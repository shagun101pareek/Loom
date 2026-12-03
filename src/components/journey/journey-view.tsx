"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import gsap from "gsap";
import { JOURNEY_CHAPTERS, type JourneyChapter } from "@/content/journey";
import { HoneyBee } from "@/components/journey/honey-bee";
import {
  ChapterMark,
  Flower,
  Hive,
  HoneyJar,
  Sprig,
  Sprout,
} from "@/components/journey/journey-marks";
import { useDeck, useSlideActive } from "@/components/deck/deck-context";
import { prefersReducedMotion } from "@/lib/animations";
import "./journey.css";

const TOTAL = JOURNEY_CHAPTERS.length;
const PETAL_TONES = ["#d9e6d6", "#f3e2c4", "#f2d3cd", "#e9dcc0"];
/** Night colour the meadow is painted over with. */
const NIGHT = "14, 13, 20";
/** How close (px) the bee must fly to a flower to find it. */
const FIND_RADIUS = 72;
/** Idle time before the bee wanders toward the next flower on its own. */
const AUTOPILOT_MS = 3500;

type Spot = { x: number; y: number; card: "above" | "below" };
type Point = { x: number; y: number };

type Geo = {
  w: number;
  h: number;
  mobile: boolean;
  spots: Spot[];
  hive: Point;
  route: string;
  stars: Array<{ x: number; y: number; r: number; d: number }>;
};

function buildGeo(w: number, h: number): Geo {
  const mobile = w < 760;
  const layout: Array<[number, number, Spot["card"]]> = mobile
    ? [
        [0.27, 0.36, "below"],
        [0.73, 0.47, "below"],
        [0.27, 0.58, "below"],
        [0.73, 0.69, "below"],
      ]
    : [
        [0.13, 0.42, "below"],
        [0.34, 0.73, "above"],
        [0.55, 0.42, "below"],
        [0.76, 0.73, "above"],
      ];
  const spots = layout.map(([x, y, card]) => ({ x: x * w, y: y * h, card }));
  const hive = mobile ? { x: w * 0.5, y: h * 0.82 } : { x: w * 0.9, y: h * 0.38 };
  const start = mobile ? { x: w * 0.1, y: h * 0.28 } : { x: w * 0.02, y: h * 0.62 };
  const route = smoothPath([start, ...spots, hive]);

  // Deterministic sky of tiny stars for the night layer.
  const stars = Array.from({ length: mobile ? 40 : 90 }, (_, i) => {
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const b = Math.sin(i * 78.233) * 12345.6789;
    return {
      x: (a - Math.floor(a)) * w,
      y: (b - Math.floor(b)) * h,
      r: 0.5 + ((i * 7) % 5) * 0.25,
      d: (i % 7) * 0.6,
    };
  });

  return { w, h, mobile, spots, hive, route, stars };
}

function smoothPath(points: Point[]) {
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function hills(width: number, height: number, waves: number, seed: number) {
  const steps = Math.max(24, Math.round(width / 30));
  let d = `M0 ${height}`;
  for (let i = 0; i <= steps; i += 1) {
    const x = (width * i) / steps;
    const t = (i / steps) * Math.PI * 2 * waves;
    const y = height * 0.45 + Math.sin(t + seed) * height * 0.2 + Math.sin(t * 2.3 + seed * 2) * height * 0.08;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L${width} ${height} Z`;
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; decay: number; r: number };

/**
 * Journey — a night meadow lit by the bee. Content sits in daylight underneath;
 * the bee follows the cursor and its honey-light reveals what it passes over.
 * Found chapters rise out of the dark like lanterns; find them all and the meadow wakes up.
 */
export function JourneyView() {
  const deck = useDeck();
  const active = useSlideActive();

  const rootRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const beeRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const target = useRef<Point | null>(null);
  const lastPointer = useRef(0);
  const foundRef = useRef<boolean[]>(JOURNEY_CHAPTERS.map(() => false));
  const sparks = useRef<Spark[]>([]);

  const [geo, setGeo] = useState<Geo | null>(null);
  const [found, setFound] = useState<boolean[]>(() => JOURNEY_CHAPTERS.map(() => false));
  const [near, setNear] = useState(-1);
  const [lightsOn, setLights] = useState(false);
  const touch = useMedia("(hover: none)");
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");
  /** Set by clicks/focus; the loop stamps the time so autopilot waits. */
  const steered = useRef(false);

  // Reduced motion: no night-time game, the meadow is simply lit.
  const lit = lightsOn || reducedMotion;
  const foundCount = found.filter(Boolean).length;
  const allFound = foundCount === TOTAL;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      if (w && h) setGeo((g) => (g && g.w === w && Math.abs(g.h - h) < 40 ? g : buildGeo(w, h)));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(root);
    return () => watch.disconnect();
  }, []);

  const burst = useCallback((x: number, y: number, count: number, spread = 1) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.6 + Math.random() * 2.4) * spread;
      sparks.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        life: 1,
        decay: 0.012 + Math.random() * 0.016,
        r: 1 + Math.random() * 2.2,
      });
    }
  }, []);

  const markFound = useCallback(
    (i: number) => {
      if (foundRef.current[i]) return;
      foundRef.current = foundRef.current.map((v, j) => v || j === i);
      setFound(foundRef.current);
      const spot = geo?.spots[i];
      if (spot) burst(spot.x, spot.y, 40, 1.3);
    },
    [geo, burst],
  );

  // When every chapter is found, the meadow wakes up.
  useEffect(() => {
    if (!allFound || lit) return;
    const id = window.setTimeout(() => setLights(true), 900);
    return () => window.clearTimeout(id);
  }, [allFound, lit]);

  /* ------------------------------ the loop ------------------------------ */

  useEffect(() => {
    const root = rootRef.current;
    const dark = darkRef.current;
    const fx = fxRef.current;
    const bee = beeRef.current;
    const turn = turnRef.current;
    const darkCtx = dark?.getContext("2d");
    const fxCtx = fx?.getContext("2d");
    if (!geo || !active || !root || !dark || !fx || !bee || !turn || !darkCtx || !fxCtx) return;

    const reduced = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const canvas of [dark, fx]) {
      canvas.width = geo.w * dpr;
      canvas.height = geo.h * dpr;
    }
    darkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    darkCtx.fillStyle = `rgb(${NIGHT})`;
    darkCtx.fillRect(0, 0, geo.w, geo.h);

    const pos = { x: geo.w * 0.08, y: geo.h * 0.6 };
    const vel = { x: 0, y: 0 };
    let flip = 1;
    let flipShown = 1;
    let tilt = 0;
    let nearShown = -1;
    let lastSpark = 0;
    const light = Math.min(230, Math.max(140, geo.w * 0.13));

    const toLocal = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      target.current = toLocal(event);
      lastPointer.current = performance.now();
    };
    const onDown = (event: PointerEvent) => {
      target.current = toLocal(event);
      lastPointer.current = performance.now();
    };

    const tick = () => {
      const raw = gsap.ticker.deltaRatio(60);
      const ratio = Number.isFinite(raw) ? Math.min(3, Math.max(0.2, raw)) : 1;
      const now = performance.now();
      if (steered.current) {
        steered.current = false;
        lastPointer.current = now;
      }

      // Where to fly: the cursor, or (when idle) toward the next unfound flower.
      let goal = target.current;
      let pull = 0.085;
      const autopilot = !goal || now - lastPointer.current > AUTOPILOT_MS;
      if (autopilot || !goal) {
        // Idle: circle the next unfound flower as a hint, without finding it.
        const next = foundRef.current.findIndex((f) => !f);
        const spot = next >= 0 ? geo.spots[next] : geo.hive;
        const t = now / 1000;
        goal = { x: spot.x + Math.cos(t * 0.9) * 120, y: spot.y + Math.sin(t * 0.9) * 95 };
        pull = 0.018;
      }
      const ax = (goal.x - pos.x) * pull;
      const ay = (goal.y - pos.y) * pull;
      vel.x = (vel.x + ax) * 0.72;
      vel.y = (vel.y + ay) * 0.72;
      pos.x += vel.x * ratio;
      pos.y += vel.y * ratio;

      const speed = Math.hypot(vel.x, vel.y);
      if (Math.abs(vel.x) > 0.35) flip = vel.x > 0 ? 1 : -1;
      const goalTilt = Math.max(-30, Math.min(30, vel.y * 2.2));
      tilt += (goalTilt - tilt) * Math.min(1, 0.12 * ratio);
      flipShown += (flip - flipShown) * Math.min(1, 0.2 * ratio);

      bee.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      turn.style.transform = `scaleX(${flipShown.toFixed(3)}) rotate(${(tilt * flip).toFixed(2)}deg)`;
      bee.style.setProperty("--flap", reduced ? "1" : Math.min(2.4, 1 + speed * 0.12).toFixed(3));
      if (glowRef.current) glowRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

      // Discovery and the nearest found chapter.
      let closest = -1;
      let closestDist = Infinity;
      geo.spots.forEach((spot, i) => {
        const dist = Math.hypot(pos.x - spot.x, pos.y - spot.y);
        if (!autopilot && dist < FIND_RADIUS) markFound(i);
        if (foundRef.current[i] && dist < 170 && dist < closestDist) {
          closest = i;
          closestDist = dist;
        }
      });
      if (closest !== nearShown) {
        nearShown = closest;
        setNear(closest);
      }

      // Night: slowly re-darken, then let the bee's light through.
      darkCtx.globalCompositeOperation = "source-over";
      darkCtx.fillStyle = `rgba(${NIGHT}, 0.05)`;
      darkCtx.fillRect(0, 0, geo.w, geo.h);
      darkCtx.globalCompositeOperation = "destination-out";
      const flicker = reduced ? 1 : 1 + Math.sin(now / 260) * 0.03;
      const radius = light * flicker;
      const beam = darkCtx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, radius);
      beam.addColorStop(0, "rgba(0,0,0,1)");
      beam.addColorStop(0.5, "rgba(0,0,0,0.9)");
      beam.addColorStop(1, "rgba(0,0,0,0)");
      darkCtx.fillStyle = beam;
      darkCtx.beginPath();
      darkCtx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      darkCtx.fill();
      // Pollen sparks behind the bee.
      if (!reduced && speed > 1.2 && now - lastSpark > 22) {
        lastSpark = now;
        sparks.current.push({
          x: pos.x - flipShown * 26,
          y: pos.y + 6,
          vx: (Math.random() - 0.5) * 0.6,
          vy: Math.random() * 0.4,
          life: 1,
          decay: 0.015 + Math.random() * 0.012,
          r: 0.9 + Math.random() * 1.6,
        });
      }
      fxCtx.clearRect(0, 0, geo.w, geo.h);
      fxCtx.globalCompositeOperation = "lighter";
      const list = sparks.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const s = list[i];
        s.x += s.vx * ratio;
        s.y += s.vy * ratio;
        s.vx *= 0.97;
        s.vy = s.vy * 0.97 + 0.025 * ratio;
        s.life -= s.decay * ratio;
        if (s.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        fxCtx.globalAlpha = Math.max(0, s.life);
        fxCtx.fillStyle = "#ffcf73";
        fxCtx.shadowColor = "#ffb347";
        fxCtx.shadowBlur = 8;
        fxCtx.beginPath();
        fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;
      fxCtx.shadowBlur = 0;
      if (list.length > 300) list.splice(0, list.length - 300);
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerdown", onDown, { passive: true });
    gsap.ticker.add(tick);
    tick();
    return () => {
      gsap.ticker.remove(tick);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [geo, active, markFound]);

  const flyTo = (i: number) => {
    const spot = geo?.spots[i];
    if (!spot) return;
    target.current = { x: spot.x, y: spot.y - 10 };
    steered.current = true;
    markFound(i);
  };

  const lightAll = () => {
    foundRef.current = JOURNEY_CHAPTERS.map(() => true);
    setFound(foundRef.current);
    setLights(true);
  };

  const darkAgain = () => {
    foundRef.current = JOURNEY_CHAPTERS.map(() => false);
    setFound(foundRef.current);
    setLights(false);
    const dark = darkRef.current;
    const ctx = dark?.getContext("2d");
    if (dark && ctx && geo) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgb(${NIGHT})`;
      ctx.fillRect(0, 0, geo.w, geo.h);
    }
  };

  const sheet = near >= 0 ? JOURNEY_CHAPTERS[near] : null;
  const latest = [...found].lastIndexOf(true);
  const announcement = lit
    ? "The meadow is lit. And this is only the beginning."
    : latest >= 0
      ? `${JOURNEY_CHAPTERS[latest].title} found. ${foundCount} of ${TOTAL}.`
      : "";

  return (
    <div
      ref={rootRef}
      className={`jt${lit ? " is-lit" : ""}${touch ? " is-touch" : ""}`}
      aria-labelledby="jt-title"
    >
      {/* Daylight: the real content, revealed by the bee's light. */}
      <div className="jt-day">
        <span className="jt-sun" aria-hidden="true" />
        {geo ? (
          <>
            <svg className="jt-hills" viewBox={`0 0 ${geo.w} ${geo.h * 0.3}`} preserveAspectRatio="none" aria-hidden="true">
              <path className="jt-hill-back" d={hills(geo.w, geo.h * 0.3, 1.6, 1.1)} />
              <path className="jt-hill-front" d={hills(geo.w, geo.h * 0.3, 2.4, 3.4)} transform={`translate(0 ${geo.h * 0.07})`} />
            </svg>
            <svg className="jt-route" viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
              <path d={geo.route} />
            </svg>
            <Sprig className="jt-sprig jt-sprig-a" />
            <Sprig className="jt-sprig jt-sprig-b" />

            <ol className="jt-spots">
              {JOURNEY_CHAPTERS.map((chapter, i) => {
                const spot = geo.spots[i];
                return (
                  <li
                    key={chapter.id}
                    className={`jt-spot is-card-${spot.card}${found[i] ? " is-found" : ""}${near === i ? " is-near" : ""}`}
                    style={{ left: spot.x, top: spot.y }}
                  >
                    <Sprout className="jt-sprout" />
                    <button
                      type="button"
                      className="jt-flower"
                      aria-label={`Fly to chapter ${chapter.index}: ${chapter.title}`}
                      onClick={() => flyTo(i)}
                      onFocus={() => flyTo(i)}
                    >
                      <Flower tone={PETAL_TONES[i % PETAL_TONES.length]} />
                      <span className="jt-flower-mark">
                        <ChapterMark motif={chapter.motif} />
                      </span>
                    </button>
                    <ChapterCard chapter={chapter} className="jt-card" />
                  </li>
                );
              })}
            </ol>

            <div className="jt-hive" style={{ left: geo.hive.x, top: geo.hive.y }} aria-hidden="true">
              <Hive />
            </div>
          </>
        ) : null}
      </div>

      {/* Night, and what can be made out in it. */}
      <canvas ref={darkRef} className="jt-night" aria-hidden="true" />
      {geo ? (
        <svg className="jt-ghost" viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
          {geo.stars.map((star, i) => (
            <circle
              key={i}
              className="jt-star"
              cx={star.x}
              cy={star.y}
              r={star.r}
              style={{ animationDelay: `${star.d}s` }}
            />
          ))}
          <path className="jt-ghost-route" d={geo.route} />
          {geo.spots.map((spot, i) => (
            <g key={i} className={found[i] ? "is-found" : undefined}>
              <circle className="jt-ghost-ring" cx={spot.x} cy={spot.y} r={40} />
              <text className="jt-ghost-num" x={spot.x} y={spot.y + 4}>
                {JOURNEY_CHAPTERS[i].index}
              </text>
            </g>
          ))}
          <path
            className="jt-ghost-hex"
            transform={`translate(${geo.hive.x} ${geo.hive.y})`}
            d="M0 -30 26 -15 26 15 0 30 -26 15 -26 -15Z"
          />
        </svg>
      ) : null}
      <canvas ref={fxRef} className="jt-fx" aria-hidden="true" />

      <div ref={glowRef} className="jt-glow" aria-hidden="true" />
      <div ref={beeRef} className="jt-bee" aria-hidden="true">
        <div ref={turnRef} className="jt-bee-turn">
          <div className="bee-bob">
            <HoneyBee />
          </div>
        </div>
      </div>

      <header className="jt-head">
        <p className="jt-kicker">
          <span className="jt-dot" aria-hidden="true" /> 02 / Journey — a little flight
        </p>
        <h2 id="jt-title" className="jt-title">
          Follow the <em>honey light.</em>
        </h2>
        <p className="jt-hint">
          {lit
            ? "Every chapter found."
            : touch
              ? "Tap around — the bee lights the way."
              : "Move your cursor — the bee lights the way."}
        </p>
      </header>

      <div className="jt-hud">
        <HoneyJar level={foundCount / TOTAL} />
        <p>
          <strong>
            {foundCount}/{TOTAL}
          </strong>
          <span>chapters found</span>
        </p>
        {!lit ? (
          <button type="button" className="jt-hud-btn" onClick={lightAll}>
            Light it all up
          </button>
        ) : (
          <button type="button" className="jt-hud-btn" onClick={darkAgain}>
            Back to night ↺
          </button>
        )}
      </div>

      <div className="jt-finale" aria-hidden={!lit}>
        <p>And this is only the beginning.</p>
        <button type="button" onClick={() => deck.goToChapter("projects")} tabIndex={lit ? 0 : -1}>
          See what I’ve built <span aria-hidden="true">↓</span>
        </button>
      </div>

      {/* Phones: the chapter under the light rises as a sheet. */}
      {sheet ? <ChapterCard key={sheet.id} chapter={sheet} className="jt-sheet" /> : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

function ChapterCard({ chapter, className }: { chapter: JourneyChapter; className: string }) {
  return (
    <article className={className} aria-label={`${chapter.index}: ${chapter.title}`}>
      <p className="jt-card-meta">
        <span>{chapter.index}</span>
        <span>{chapter.timeline}</span>
      </p>
      <h3 className="jt-card-title">{chapter.title}</h3>
      <p className="jt-card-place">{chapter.place}</p>
      <p className="jt-card-copy">{chapter.description}</p>
      <ul className="jt-chips" aria-label="Technologies">
        {chapter.technologies.map((tech, t) => (
          <li key={tech} style={{ "--t": t } as CSSProperties}>
            {tech}
          </li>
        ))}
      </ul>
    </article>
  );
}

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
