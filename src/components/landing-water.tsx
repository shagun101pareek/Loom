"use client";

import { useEffect, useRef } from "react";

/**
 * Water on the name page: the cursor drags ripples across the white sheet like
 * a hand through a still lake, and the big name bends under them.
 *
 * A small height-field wave simulation runs on the GPU. While it is on, the
 * name is drawn by this canvas (refracted through the water) and the DOM copy
 * is hidden; when the doors start to open it hands back to the DOM.
 */

const VERT = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const MAX_DROPS = 12;

const UPDATE = `#version 300 es
precision highp float;
uniform sampler2D u_state;
uniform vec2 u_texel;
uniform float u_aspect;
uniform vec4 u_drops[${MAX_DROPS}];
uniform int u_count;
in vec2 v_uv;
out vec4 o;
void main() {
  vec4 info = texture(u_state, v_uv);
  float avg = (
    texture(u_state, v_uv - vec2(u_texel.x, 0.0)).r +
    texture(u_state, v_uv + vec2(u_texel.x, 0.0)).r +
    texture(u_state, v_uv - vec2(0.0, u_texel.y)).r +
    texture(u_state, v_uv + vec2(0.0, u_texel.y)).r) * 0.25;
  info.g += (avg - info.r) * 2.0;
  info.g *= 0.986;
  info.r += info.g;
  info.r *= 0.998;
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    if (i >= u_count) break;
    vec4 d = u_drops[i];
    vec2 p = v_uv - d.xy;
    p.x *= u_aspect;
    float k = max(0.0, 1.0 - length(p) / d.w);
    k = 0.5 - cos(k * 3.14159265) * 0.5;
    info.r += k * d.z;
  }
  o = info;
}`;

const RENDER = `#version 300 es
precision highp float;
uniform sampler2D u_state;
uniform sampler2D u_text;
uniform vec2 u_texel;
in vec2 v_uv;
out vec4 o;
void main() {
  float hL = texture(u_state, v_uv - vec2(u_texel.x, 0.0)).r;
  float hR = texture(u_state, v_uv + vec2(u_texel.x, 0.0)).r;
  float hD = texture(u_state, v_uv - vec2(0.0, u_texel.y)).r;
  float hU = texture(u_state, v_uv + vec2(0.0, u_texel.y)).r;
  float h = texture(u_state, v_uv).r;
  vec3 n = normalize(vec3((hL - hR) * 2.4, (hD - hU) * 2.4, 1.0));

  // Refract the name through the surface.
  vec4 text = texture(u_text, v_uv + n.xy * 0.045);

  // Light from the upper left: slopes facing away darken, facing it brighten.
  vec3 light = normalize(vec3(-0.45, 0.6, 1.0));
  float shade = dot(n, light) - light.z;
  float shadow = clamp(-shade * 3.2, 0.0, 0.42);
  float glint = clamp(shade * 4.0, 0.0, 0.75);
  float tint = clamp(abs(h) * 0.35, 0.0, 0.08);

  // Premultiplied: cool lake shadow + faint tint, with the name on top.
  vec3 water = vec3(0.16, 0.27, 0.38);
  float a = clamp(shadow + tint, 0.0, 0.5);
  vec4 under = vec4(water * a, a);
  text.rgb = mix(text.rgb, vec3(text.a), glint * 0.8);
  o = text + under * (1.0 - text.a);
}`;

type Gl = {
  gl: WebGL2RenderingContext;
  update: WebGLProgram;
  render: WebGLProgram;
  quad: WebGLBuffer;
  targets: Array<{ tex: WebGLTexture; fbo: WebGLFramebuffer }>;
  text: WebGLTexture;
  simW: number;
  simH: number;
};

function compile(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const;
  for (const [type, source] of shaders) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a_pos");
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function LandingWater() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;
    const update = compile(gl, VERT, UPDATE);
    const render = compile(gl, VERT, RENDER);
    const quad = gl.createBuffer();
    const textTex = gl.createTexture();
    if (!update || !render || !quad || !textTex) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const g: Gl = { gl, update, render, quad, targets: [], text: textTex, simW: 0, simH: 0 };
    const textCanvas = document.createElement("canvas");
    const html = document.documentElement;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let running = false;
    let flip = 0;
    let nameColor = "";
    const drops: Array<[number, number, number, number]> = [];
    let last: { x: number; y: number } | null = null;

    const makeTarget = () => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, g.simW, g.simH, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fbo };
    };

    /** Draw the name exactly where the DOM puts it, into the texture the water bends. */
    const paintText = () => {
      textCanvas.width = canvas.width;
      textCanvas.height = canvas.height;
      const ctx = textCanvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const name = document.querySelector<HTMLElement>(".home-doors-overlay .landing-name");
      if (name) {
        if (!nameColor) nameColor = getComputedStyle(name).color;
        ctx.fillStyle = nameColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        name.querySelectorAll<HTMLElement>(":scope > span").forEach((line) => {
          const style = getComputedStyle(line);
          ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          if ("letterSpacing" in ctx) {
            (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = style.letterSpacing;
          }
          const range = document.createRange();
          range.selectNodeContents(line);
          const box = range.getBoundingClientRect();
          const text = (line.textContent ?? "").toUpperCase();
          const m = ctx.measureText(text);
          const ascent = m.fontBoundingBoxAscent;
          const descent = m.fontBoundingBoxDescent;
          const baseline = box.top + (box.height - (ascent + descent)) / 2 + ascent;
          ctx.fillText(text, box.left, baseline);
        });
      }
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const simW = Math.max(64, Math.round(width / 4));
      const simH = Math.max(64, Math.round(height / 4));
      if (simW !== g.simW || simH !== g.simH) {
        g.targets.forEach((t) => {
          gl.deleteTexture(t.tex);
          gl.deleteFramebuffer(t.fbo);
        });
        g.simW = simW;
        g.simH = simH;
        g.targets = [makeTarget(), makeTarget()];
      }
      paintText();
    };

    const drawQuad = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const step = () => {
      const src = g.targets[flip];
      const dst = g.targets[1 - flip];
      gl.useProgram(update);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
      gl.viewport(0, 0, g.simW, g.simH);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(gl.getUniformLocation(update, "u_state"), 0);
      gl.uniform2f(gl.getUniformLocation(update, "u_texel"), 1 / g.simW, 1 / g.simH);
      gl.uniform1f(gl.getUniformLocation(update, "u_aspect"), width / height);
      const batch = drops.splice(0, MAX_DROPS);
      const flat = new Float32Array(MAX_DROPS * 4);
      batch.forEach((d, i) => flat.set(d, i * 4));
      gl.uniform4fv(gl.getUniformLocation(update, "u_drops"), flat);
      gl.uniform1i(gl.getUniformLocation(update, "u_count"), batch.length);
      drawQuad();
      flip = 1 - flip;
    };

    const draw = () => {
      gl.useProgram(render);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, g.targets[flip].tex);
      gl.uniform1i(gl.getUniformLocation(render, "u_state"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.uniform1i(gl.getUniformLocation(render, "u_text"), 1);
      gl.uniform2f(gl.getUniformLocation(render, "u_texel"), 1 / g.simW, 1 / g.simH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      drawQuad();
    };

    const loop = () => {
      step();
      step();
      draw();
      frame = requestAnimationFrame(loop);
    };

    const addDrop = (x: number, y: number, strength: number, radius = 0.028) => {
      drops.push([x / width, 1 - y / height, strength, radius]);
      if (drops.length > MAX_DROPS * 4) drops.splice(0, drops.length - MAX_DROPS * 4);
    };

    // The cursor trails ripples behind it, stronger the faster it moves.
    const onMove = (event: PointerEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      if (!last) {
        last = { x, y };
        addDrop(x, y, 0.25);
        return;
      }
      const dx = x - last.x;
      const dy = y - last.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) return;
      const strength = Math.min(0.5, 0.08 + dist * 0.006);
      const steps = Math.min(6, Math.ceil(dist / 18));
      for (let i = 1; i <= steps; i++) addDrop(last.x + (dx * i) / steps, last.y + (dy * i) / steps, strength / steps + 0.04);
      last = { x, y };
    };
    const onLeave = () => {
      last = null;
    };
    const onDown = (event: PointerEvent) => addDrop(event.clientX, event.clientY, 1.1, 0.05);

    const start = async () => {
      if (running) return;
      running = true;
      await document.fonts.ready;
      if (!running) return;
      resize();
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("resize", resize);
      // One soft ripple out of the name, so the surface reads as water.
      const name = document.querySelector<HTMLElement>(".home-doors-overlay .landing-name");
      if (name) {
        const box = name.getBoundingClientRect();
        addDrop(box.left + box.width * 0.62, box.top + box.height * 0.5, 1.2, 0.06);
      }
      loop();
      requestAnimationFrame(() => {
        if (!running) return;
        canvas.classList.add("is-on");
        html.dataset.water = "on";
      });
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      canvas.classList.remove("is-on");
      delete html.dataset.water;
      last = null;
    };

    const sync = () => {
      if (html.dataset.homePhase === "lockup") void start();
      else stop();
    };
    const watch = new MutationObserver(sync);
    watch.observe(html, { attributes: true, attributeFilter: ["data-home-phase"] });
    sync();

    return () => {
      watch.disconnect();
      stop();
    };
  }, []);

  return <canvas ref={canvasRef} className="landing-water" aria-hidden="true" />;
}
