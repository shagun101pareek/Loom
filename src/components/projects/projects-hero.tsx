"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { PROJECTS } from "@/content/projects";
import { useSlideActive, useSlideControl } from "@/components/deck/deck-context";
import { CaseStudy } from "@/components/projects/case-study";
import { prefersReducedMotion } from "@/lib/animations";
import "./projects-hero.css";

type CardSpec = {
  id: string;
  /** Project slug for clickable cards; decorative cards have none. */
  slug?: string;
  x: number;
  y: number;
  w: number;
  rot: number;
  depth: number;
  front: boolean;
  mobile: boolean;
};

const CARDS: CardSpec[] = [
  { id: "forgeflow", slug: "forgeflow", x: 15, y: 30, w: 15.5, rot: -8, depth: 0.9, front: false, mobile: true },
  { id: "terminal", x: 66, y: 17, w: 10, rot: -4, depth: 0.5, front: false, mobile: false },
  { id: "netskope", slug: "netskope", x: 84, y: 30, w: 13.5, rot: 7, depth: 1.15, front: false, mobile: true },
  { id: "code", x: 12, y: 71, w: 12, rot: 6, depth: 0.6, front: true, mobile: false },
  { id: "motionplay", slug: "motionplay", x: 36, y: 80, w: 12.5, rot: -6, depth: 1.25, front: true, mobile: true },
  { id: "sticker", x: 60, y: 82, w: 7.5, rot: 12, depth: 0.8, front: true, mobile: false },
  { id: "store-rating-platform", slug: "store-rating-platform", x: 85, y: 72, w: 13, rot: -5, depth: 1, front: true, mobile: true },
];

/**
 * Projects — a loud, poster-like screen: a loader, masked headline and project
 * cards scattered in depth. Clicking a card opens its case study in place.
 */
export function ProjectsHero() {
  const active = useSlideActive();
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const floatRefs = useRef<Array<HTMLDivElement | null>>([]);

  /** Scroll progress through the hero, 0..1 (goal and eased value). */
  const goal = useRef(0);
  const shown = useRef(0);
  const edgeSince = useRef({ start: 0, end: 0 });
  const loaded = useRef(false);
  const [clock, setClock] = useState("");
  const [caseSlug, setCaseSlug] = useState<string | null>(null);

  const setGoal = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    const now = performance.now();
    if (next >= 1 && goal.current < 1) edgeSince.current.end = now;
    if (next <= 0 && goal.current > 0) edgeSince.current.start = now;
    goal.current = next;
  };

  useSlideControl({
    wheel: (delta, gestureStart) => {
      // An open case study owns the wheel.
      if (caseSlug) return true;
      if (delta > 0 && goal.current >= 1) return edgeSince.current.end >= gestureStart;
      if (delta < 0 && goal.current <= 0) return edgeSince.current.start >= gestureStart;
      setGoal(goal.current + delta / 420);
      return true;
    },
    step: (direction) => {
      if (caseSlug) return true;
      if (direction > 0 && goal.current < 1) {
        setGoal(1);
        return true;
      }
      if (direction < 0 && goal.current > 0) {
        setGoal(0);
        return true;
      }
      return false;
    },
    enter: (from) => {
      const at = from === "above" ? 0 : 1;
      goal.current = at;
      shown.current = at;
      const now = performance.now();
      edgeSince.current = { start: now, end: now };
    },
  });

  // A live local clock in the corner, like a studio site's status line.
  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      );
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Entrance: loader (first visit only), headline rises, cards fly out from the centre.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    const reduced = prefersReducedMotion();
    const words = root.querySelectorAll("[data-ph-word]");
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    const bits = root.querySelectorAll("[data-ph-bit]");

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(loaderRef.current, { autoAlpha: 0 });
        gsap.set([words, cards, bits], { clearProps: "all" });
        return;
      }
      const box = root.getBoundingClientRect();
      const tl = gsap.timeline({ delay: 0.35 });

      if (!loaded.current && loaderRef.current && counterRef.current) {
        loaded.current = true;
        const count = { v: 0 };
        gsap.set(loaderRef.current, { autoAlpha: 1 });
        tl.to(count, {
          v: 100,
          duration: 1.1,
          ease: "power2.inOut",
          onUpdate: () => {
            if (counterRef.current) counterRef.current.textContent = String(Math.round(count.v));
          },
        })
          .fromTo(
            loaderRef.current.querySelector("[data-ph-line]"),
            { scaleX: 0 },
            { scaleX: 1, duration: 1.1, ease: "power2.inOut" },
            0,
          )
          .to(loaderRef.current, { autoAlpha: 0, yPercent: -12, duration: 0.45, ease: "power2.in" });
      } else if (loaderRef.current) {
        gsap.set(loaderRef.current, { autoAlpha: 0 });
      }

      tl.fromTo(
        words,
        { yPercent: 115 },
        { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.08 },
      )
        .fromTo(
          cards,
          {
            x: (i) => box.width * ((50 - CARDS[i].x) / 100),
            y: (i) => box.height * ((50 - CARDS[i].y) / 100),
            scale: 0.35,
            rotation: 0,
            autoAlpha: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            autoAlpha: 1,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.05,
          },
          "-=0.75",
        )
        .fromTo(bits, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05 }, "-=0.9");
    }, root);

    return () => ctx.revert();
  }, [active]);

  // Depth: cursor parallax + scroll progress, every frame while on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    const reduced = prefersReducedMotion();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = root.getBoundingClientRect();
      pointer.tx = (event.clientX - box.left) / box.width - 0.5;
      pointer.ty = (event.clientY - box.top) / box.height - 0.5;
    };

    const tick = () => {
      const raw = gsap.ticker.deltaRatio(60);
      const ratio = Number.isFinite(raw) ? Math.min(3, Math.max(0.2, raw)) : 1;
      const ease = 1 - Math.pow(0.88, ratio);
      shown.current += (goal.current - shown.current) * (reduced ? 1 : ease);
      pointer.x += (pointer.tx - pointer.x) * 0.08 * ratio;
      pointer.y += (pointer.ty - pointer.y) * 0.08 * ratio;
      const p = shown.current;
      const vh = root.clientHeight;
      // On narrow screens the cards would cover the headline: drift less, fade back.
      const narrow = root.clientWidth < 760;
      const drift = narrow ? 0.1 : 0.34;

      root.style.setProperty("--ph-p", p.toFixed(4));
      if (headRef.current) {
        headRef.current.style.transform = `translate3d(${-pointer.x * 14}px, ${-pointer.y * 10 - p * vh * 0.2}px, 0) scale(${1 - p * 0.08})`;
      }
      CARDS.forEach((card, i) => {
        const el = floatRefs.current[i];
        if (!el) return;
        const px = pointer.x * card.depth * 46;
        const py = pointer.y * card.depth * 34 - p * vh * drift * card.depth;
        const rot = card.rot + pointer.x * card.depth * 5;
        el.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${rot.toFixed(2)}deg)`;
        el.style.opacity = narrow ? String(1 - p * 0.55) : "";
      });
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    gsap.ticker.add(tick);
    tick();
    return () => {
      gsap.ticker.remove(tick);
      root.removeEventListener("pointermove", onMove);
    };
  }, [active]);

  const openProject = (slug: string) => setCaseSlug(slug);
  const caseProject = PROJECTS.find((p) => p.slug === caseSlug) ?? null;

  return (
    <div ref={rootRef} className="ph" aria-labelledby="ph-title">
      <div className="ph-grain" aria-hidden="true" />

      <p className="ph-meta ph-meta-tl" data-ph-bit>
        <span className="ph-dot" aria-hidden="true" /> Selected work · 2026
      </p>
      <p className="ph-meta ph-meta-bl" data-ph-bit>
        Local time {clock} · {PROJECTS.length} projects shipped
      </p>
      <button type="button" className="ph-meta ph-meta-br ph-scroll" data-ph-bit onClick={() => setGoal(goal.current < 1 ? 1 : 0)}>
        Scroll to explore <span aria-hidden="true">↓</span>
      </button>

      {CARDS.map((card, i) => (
        <div
          key={card.id}
          ref={(node) => {
            cardRefs.current[i] = node;
          }}
          className={`ph-card${card.front ? " is-front" : ""}${card.mobile ? "" : " is-desktop-only"}`}
          data-card={card.id}
          style={{ left: `${card.x}%`, top: `${card.y}%`, "--w": card.w } as CSSProperties}
        >
          <div
            ref={(node) => {
              floatRefs.current[i] = node;
            }}
            className="ph-card-float"
          >
            {card.slug ? (
              <button
                type="button"
                className="ph-card-face is-project"
                onClick={() => openProject(card.slug!)}
                aria-label={`Open the ${PROJECTS.find((p) => p.slug === card.slug)?.title} case study`}
              >
                <CardArt id={card.id} />
                <span className="ph-card-cta" aria-hidden="true">
                  Open ↗
                </span>
              </button>
            ) : (
              <div className="ph-card-face" aria-hidden="true">
                <CardArt id={card.id} />
              </div>
            )}
          </div>
        </div>
      ))}

      <div ref={headRef} className="ph-head">
        <p className="ph-kicker" data-ph-bit>
          <span className="ph-dot" aria-hidden="true" /> 03 / Projects — things I&apos;ve put into motion
        </p>
        <h2 id="ph-title" className="ph-title">
          <span className="ph-line">
            <span data-ph-word>MY PROJECTS</span>
          </span>
          <span className="ph-line">
            <span data-ph-word>
              IN <span className="ph-outline">MOTION</span>
              <span className="ph-period" aria-hidden="true" />
            </span>
          </span>
        </h2>
      </div>

      {caseProject ? <CaseStudy project={caseProject} onClose={() => setCaseSlug(null)} /> : null}

      <div ref={loaderRef} className="ph-loader" aria-hidden="true">
        <span className="ph-loader-count">
          <span ref={counterRef}>0</span>
          <sup>%</sup>
        </span>
        <span className="ph-loader-line" data-ph-line />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Card artwork: small drawn previews of each project.                  */
/* ------------------------------------------------------------------ */

function CardArt({ id }: { id: string }) {
  switch (id) {
    case "forgeflow":
      return (
        <div className="ph-art ph-art-forge">
          <Chrome label="ForgeFlow" />
          <div className="ph-forge-prompt">
            <span>“a dashboard with charts…”</span>
            <b>→</b>
          </div>
          <div className="ph-forge-grid">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <Caption title="ForgeFlow" sub="AI · Prototyping" />
        </div>
      );
    case "netskope":
      return (
        <div className="ph-art ph-art-net">
          <Chrome label="Netskope" />
          <div className="ph-net-bars">
            {[
              [0, 46],
              [10, 30],
              [18, 62],
              [26, 22],
              [34, 40],
              [48, 30],
              [52, 36],
            ].map(([left, width], i) => (
              <span key={i} style={{ marginLeft: `${left}%`, width: `${width}%` }} />
            ))}
          </div>
          <Caption title="Netskope" sub="Platform · Inspection" />
        </div>
      );
    case "motionplay":
      return (
        <div className="ph-art ph-art-motion">
          <div className="ph-motion-table">
            <span className="ph-motion-net" />
            <span className="ph-motion-ball" />
            <span className="ph-motion-paddle ph-motion-paddle-a" />
            <span className="ph-motion-paddle ph-motion-paddle-b" />
          </div>
          <Caption title="MotionPlay" sub="Realtime · Play" />
        </div>
      );
    case "store-rating-platform":
      return (
        <div className="ph-art ph-art-store">
          <div className="ph-store-row">
            <span className="ph-store-avatar" />
            <span className="ph-store-lines">
              <i />
              <i />
            </span>
          </div>
          <p className="ph-store-score">
            4.8 <span>★★★★★</span>
          </p>
          <div className="ph-store-bars">
            <i style={{ width: "86%" }} />
            <i style={{ width: "64%" }} />
            <i style={{ width: "30%" }} />
          </div>
          <Caption title="Store Rating" sub="Full-stack · Product" />
        </div>
      );
    case "terminal":
      return (
        <div className="ph-art ph-art-term">
          <p>
            <b>$</b> git push origin main
          </p>
          <p className="ph-dim">✓ build passed</p>
          <p>
            <b>$</b> ship it<span className="ph-caret" />
          </p>
        </div>
      );
    case "code":
      return (
        <div className="ph-art ph-art-code">
          <p>
            <em>export</em> <b>function</b> build() {"{"}
          </p>
          <p>
            &nbsp;&nbsp;<em>return</em> idea
          </p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;.design()</p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;.ship();</p>
          <p>{"}"}</p>
        </div>
      );
    case "sticker":
      return (
        <div className="ph-art ph-art-sticker">
          <span>
            SHIPPED
            <br />
            WITH CARE
          </span>
        </div>
      );
    default:
      return null;
  }
}

function Chrome({ label }: { label: string }) {
  return (
    <div className="ph-chrome">
      <i />
      <i />
      <i />
      <span>{label.toLowerCase()}.app</span>
    </div>
  );
}

function Caption({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="ph-caption">
      <strong>{title}</strong>
      <span>{sub}</span>
    </div>
  );
}
