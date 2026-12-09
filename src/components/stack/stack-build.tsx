"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { BUILD_FLOW } from "@/content/stack";
import { useSlideActive } from "@/components/deck/deck-context";
import { prefersReducedMotion } from "@/lib/animations";
import "./stack-build.css";

type Pose = { x: number; y: number; r: number; s: number };
type Geometry = {
  /** Container size at full scale (when held open). */
  W: number;
  H: number;
  railY: number;
  /** Claw scale, in step with the root font size (1 at the 13px reference). */
  k: number;
  park: number;
  hold: Pose;
  pile: Pose[];
};

/** Pile layouts as [x, y, rotation] fractions of the stage. */
const DESKTOP_PILE: Array<[number, number, number]> = [
  [0.17, 0.8, -8],
  [0.39, 0.85, 4],
  [0.61, 0.8, -5],
  [0.82, 0.84, 7],
  [0.29, 0.65, 6],
  [0.71, 0.66, -6],
];
const PHONE_PILE: Array<[number, number, number]> = [
  [0.29, 0.63, -6],
  [0.71, 0.64, 5],
  [0.28, 0.76, 4],
  [0.72, 0.77, -6],
  [0.3, 0.89, -3],
  [0.7, 0.9, 6],
];
/** Distance from the top of the claw head to where its prongs grip. */
const REACH = 50;
const CABLE_REST = 26;

function measure(root: HTMLElement): Geometry {
  const w = root.clientWidth;
  const h = root.clientHeight;
  const phone = w <= 900;
  // Proportional to the window (so it looks the same at any browser zoom).
  const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 13;
  const k = phone ? 1 : rootPx / 13;
  const W = phone ? w * 0.9 : Math.min(w * 0.339, h * 0.588);
  const H = W * (phone ? 0.78 : 0.5);
  const railY = phone ? 132 : 120 * k;
  const pileW = phone ? w * 0.3 : Math.min(w * 0.1287, h * 0.223);
  const s = pileW / W;
  return {
    W,
    H,
    railY,
    k,
    park: w / 2,
    hold: { x: w / 2, y: railY + (REACH + 18) * k + H / 2, r: 0, s: 1 },
    pile: (phone ? PHONE_PILE : DESKTOP_PILE).map(([fx, fy, r]) => ({ x: fx * w, y: fy * h, r, s })),
  };
}

/**
 * Stack, screen two, "systems, not tool lists" as a claw machine. Each layer
 * of the system ships in a container; pick one and the claw grabs it, hauls it
 * up, and the doors swing open on how that layer connects to the rest.
 */
export function StackBuildSlide() {
  const active = useSlideActive();
  const rootRef = useRef<HTMLDivElement>(null);
  const clawRef = useRef<HTMLDivElement>(null);
  const cableRef = useRef<HTMLDivElement>(null);
  const crateRefs = useRef<Array<HTMLDivElement | null>>([]);
  const geo = useRef<Geometry | null>(null);
  const busy = useRef(false);
  const heldRef = useRef<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const speed = () => (prefersReducedMotion() ? 0.01 : 1);

  /** While carrying a crate, the claw rides on top of it. */
  const follow = (crate: HTMLElement) => {
    const g = geo.current;
    if (!g) return;
    const x = Number(gsap.getProperty(crate, "x"));
    const y = Number(gsap.getProperty(crate, "y"));
    const s = Number(gsap.getProperty(crate, "scale"));
    gsap.set(clawRef.current, { x });
    gsap.set(cableRef.current, { height: Math.max(8, (y - (g.H * s) / 2 - g.railY) / g.k - REACH + 12) });
  };

  /** Lower crates in the pile sit in front; all stay under the held one (30). */
  const baseZ = (i: number) => {
    const pile = geo.current?.pile ?? [];
    return 1 + pile.filter((other) => other.y < (pile[i]?.y ?? 0)).length;
  };

  const drop = (i: number, then?: () => void) => {
    const g = geo.current;
    const crate = crateRefs.current[i];
    const claw = clawRef.current;
    if (!g || !crate || !claw) return;
    busy.current = true;
    setOpen(null);
    const k = speed();
    const p = g.pile[i];
    gsap
      .timeline({
        onComplete: () => {
          busy.current = false;
          then?.();
        },
      })
      .to({}, { duration: 0.5 * k })
      .to(crate, {
        x: p.x,
        y: p.y,
        rotation: p.r,
        scale: p.s,
        duration: 0.9 * k,
        ease: "power3.inOut",
        onUpdate: () => follow(crate),
      })
      .add(() => {
        claw.classList.remove("is-closed");
        crate.style.zIndex = String(baseZ(i));
        heldRef.current = null;
        setHeld(null);
      })
      .to(cableRef.current, { height: CABLE_REST, duration: 0.45 * k, ease: "power2.out" });
  };

  const pick = (i: number) => {
    if (busy.current) return;
    if (heldRef.current === i) return;
    if (heldRef.current != null) {
      drop(heldRef.current, () => pick(i));
      return;
    }
    const g = geo.current;
    const crate = crateRefs.current[i];
    const claw = clawRef.current;
    if (!g || !crate || !claw) return;

    busy.current = true;
    heldRef.current = i;
    gsap.killTweensOf(claw);
    const k = speed();
    const p = g.pile[i];
    const from = Number(gsap.getProperty(claw, "x"));
    gsap
      .timeline({ onComplete: () => (busy.current = false) })
      .to(claw, { x: p.x, duration: (0.35 + Math.abs(from - p.x) / 1600) * k, ease: "power2.inOut" })
      .to(cableRef.current, {
        height: Math.max(8, (p.y - (g.H * p.s) / 2 - g.railY) / g.k - REACH + 12),
        duration: 0.55 * k,
        ease: "power2.in",
      })
      .add(() => claw.classList.add("is-closed"))
      .to({}, { duration: 0.22 * k })
      .add(() => {
        crate.style.zIndex = "30";
        setHeld(i);
      })
      .to(crate, {
        x: g.hold.x,
        y: g.hold.y,
        rotation: 0,
        scale: 1,
        duration: 1.05 * k,
        ease: "power3.inOut",
        onUpdate: () => follow(crate),
      })
      .add(() => setOpen(i));
  };

  // Lay out the machine, and keep it laid out on resize.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const layout = () => {
      const g = measure(root);
      geo.current = g;
      root.style.setProperty("--W", `${g.W}px`);
      root.style.setProperty("--H", `${g.H}px`);
      root.style.setProperty("--rail", `${g.railY}px`);
      root.style.setProperty("--k", String(g.k));
      crateRefs.current.forEach((crate, i) => {
        if (!crate) return;
        const pose = heldRef.current === i ? g.hold : g.pile[i];
        gsap.set(crate, { xPercent: -50, yPercent: -50, x: pose.x, y: pose.y, rotation: pose.r, scale: pose.s });
        crate.style.zIndex = heldRef.current === i ? "30" : String(baseZ(i));
      });
      const heldCrate = heldRef.current != null ? crateRefs.current[heldRef.current] : null;
      if (heldCrate) follow(heldCrate);
      else {
        gsap.set(clawRef.current, { x: g.park });
        gsap.set(cableRef.current, { height: CABLE_REST });
      }
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(root);
    return () => observer.disconnect();
     
  }, []);

  // When idle, the claw tracks the cursor along the rail.
  useEffect(() => {
    const root = rootRef.current;
    const claw = clawRef.current;
    if (!root || !claw || !active) return;
    const moveTo = gsap.quickTo(claw, "x", { duration: 0.7, ease: "power3.out" });
    const onMove = (event: PointerEvent) => {
      if (busy.current || heldRef.current != null || event.pointerType === "touch") return;
      const box = root.getBoundingClientRect();
      const x = Math.min(box.width * 0.92, Math.max(box.width * 0.08, event.clientX - box.left));
      moveTo(x);
    };
    root.addEventListener("pointermove", onMove);
    return () => root.removeEventListener("pointermove", onMove);
  }, [active]);

  // Escape puts the container back.
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && heldRef.current != null && !busy.current) drop(heldRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <div ref={rootRef} className={`sb${held != null ? " is-holding" : ""}`}>
      <div className="sb-grain" aria-hidden="true" />

      <p className="sb-word" aria-hidden="true">
        SYSTEMS
      </p>
      <p className="sb-tagline">
        Finally, a claw machine where everything you grab is a <em>win</em>.
      </p>
      {/* Gantry rail and claw */}
      <div className="sb-rail" aria-hidden="true" />
      <div ref={clawRef} className="sb-claw" aria-hidden="true">
        <span className="sb-trolley" />
        <div ref={cableRef} className="sb-cable">
          <svg className="sb-head" viewBox="0 0 80 66" focusable="false">
            <g className="sb-prong sb-prong-l">
              <path d="M37 22 15 40l4 22" />
            </g>
            <g className="sb-prong sb-prong-r">
              <path d="m43 22 22 18-4 22" />
            </g>
            <rect x="26" y="0" width="28" height="19" rx="5" className="sb-head-body" />
            <rect x="31" y="6" width="18" height="3" rx="1.5" className="sb-head-light" />
            <circle cx="40" cy="22" r="6" className="sb-head-hub" />
          </svg>
        </div>
      </div>

      {BUILD_FLOW.map((layer, i) => {
        const isHeld = held === i;
        const isOpen = open === i;
        const next = (i + 1) % BUILD_FLOW.length;
        return (
          <div
            key={layer.id}
            ref={(el) => {
              crateRefs.current[i] = el;
            }}
            className={`sb-crate${isHeld ? " is-held" : ""}${isOpen ? " is-open" : ""}`}
            style={{ "--c": layer.color, "--ci": layer.ink } as CSSProperties}
          >
            <div className="sb-box">
              <div className="sb-inside" aria-hidden={!isOpen} inert={!isOpen}>
                <div className="sb-inside-main">
                  <p className="sb-inside-kicker">
                    {String(i + 1).padStart(2, "0")} / {String(BUILD_FLOW.length).padStart(2, "0")}
                  </p>
                  <h3 className="sb-inside-title">{layer.label}</h3>
                  <p className="sb-inside-desc">{layer.detail}</p>
                </div>
                <div className="sb-inside-side">
                  <p className="sb-inside-label">From my résumé</p>
                  <ul className="sb-inside-chips">
                    {layer.tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>
                <div className="sb-inside-actions">
                  <button type="button" className="sb-btn" onClick={() => drop(i)}>
                    Put it back <span aria-hidden="true">↓</span>
                  </button>
                  <button type="button" className="sb-btn is-primary" onClick={() => pick(next)}>
                    Next: {BUILD_FLOW[next].label} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              <div className="sb-door sb-door-l" aria-hidden="true" />
              <div className="sb-door sb-door-r" aria-hidden="true">
                <span className="sb-bars" />
              </div>
              <div className="sb-face" aria-hidden="true">
                <span className="sb-label">
                  {layer.crate[0]}
                  <br />
                  {layer.crate[1]}
                </span>
                <span className="sb-code">L-{String(i + 1).padStart(2, "0")}</span>
              </div>
            </div>

            {!isHeld ? (
              <button
                type="button"
                className="sb-hit"
                aria-label={`Open: ${layer.label}`}
                onClick={() => pick(i)}
              />
            ) : null}
          </div>
        );
      })}

      <p className="sb-hint" aria-hidden="true">
        {held != null ? "esc or “put it back” to return it" : "click a container ↓"}
      </p>
    </div>
  );
}
