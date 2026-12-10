"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { PROJECTS } from "@/content/projects";
import { useSlideActive, useSlideControl } from "@/components/deck/deck-context";
import { ProjectDossier, type DossierOrigin } from "@/components/projects/project-dossier";
import { prefersReducedMotion } from "@/lib/animations";
import "./projects-hero.css";

type CardSpec = {
  id: string;
  slug: string;
  x: number;
  y: number;
  w: number;
  rot: number;
  depth: number;
  front: boolean;
  mobile: boolean;
};

const CARDS: CardSpec[] = [
  { id: "blabberly", slug: "blabberly", x: 14, y: 21, w: 15, rot: -6, depth: 0.9, front: false, mobile: true },
  { id: "airlearn", slug: "airlearn", x: 80, y: 19, w: 13, rot: 6, depth: 1.1, front: false, mobile: true },
  { id: "store-rating-platform", slug: "store-rating-platform", x: 12, y: 74, w: 15, rot: 5, depth: 0.7, front: true, mobile: true },
  { id: "netskope", slug: "netskope", x: 37, y: 85, w: 12, rot: -5, depth: 1.2, front: true, mobile: false },
  { id: "forgeflow", slug: "forgeflow", x: 57, y: 85, w: 15, rot: 4, depth: 1, front: true, mobile: true },
  { id: "motionplay", slug: "motionplay", x: 80.5, y: 68, w: 12.5, rot: -7, depth: 0.8, front: true, mobile: false },
];

/**
 * Projects, a loud, poster-like screen: a loader, masked headline and project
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

  const loaded = useRef(false);
  const [caseSlug, setCaseSlug] = useState<string | null>(null);
  const [caseOrigin, setCaseOrigin] = useState<DossierOrigin | null>(null);

  // The deck moves straight on when you scroll; only an open case study keeps the wheel.
  useSlideControl({
    wheel: () => caseSlug != null,
    step: () => caseSlug != null,
  });

  // Entrance: loader (first visit only), headline rises, cards fly out from the centre.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    const reduced = prefersReducedMotion();
    const words = root.querySelectorAll("[data-ph-word]");
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(loaderRef.current, { autoAlpha: 0 });
        gsap.set([words, cards], { clearProps: "all" });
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
        );
    }, root);

    return () => ctx.revert();
  }, [active]);

  // Depth: cursor parallax, every frame while on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || prefersReducedMotion()) return;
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
      pointer.x += (pointer.tx - pointer.x) * 0.08 * ratio;
      pointer.y += (pointer.ty - pointer.y) * 0.08 * ratio;
      if (headRef.current) {
        headRef.current.style.transform = `translate3d(${-pointer.x * 14}px, ${-pointer.y * 10}px, 0)`;
      }
      CARDS.forEach((card, i) => {
        const el = floatRefs.current[i];
        if (!el) return;
        const px = pointer.x * card.depth * 46;
        const py = pointer.y * card.depth * 34;
        const rot = card.rot + pointer.x * card.depth * 5;
        el.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${rot.toFixed(2)}deg)`;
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

  /** Open a case file out of the card that was clicked. */
  const openProject = (slug: string, from: HTMLElement) => {
    const root = rootRef.current?.getBoundingClientRect();
    const card = from.getBoundingClientRect();
    setCaseOrigin(
      root
        ? { top: card.top - root.top, left: card.left - root.left, width: card.width, height: card.height }
        : null,
    );
    setCaseSlug(slug);
  };

  return (
    <div ref={rootRef} className="ph" aria-labelledby="ph-title">
      <div className="ph-grain" aria-hidden="true" />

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
            <button
              type="button"
              className="ph-card-face is-project"
              onClick={(event) => openProject(card.slug, event.currentTarget)}
              aria-label={`Open the ${PROJECTS.find((p) => p.slug === card.slug)?.title} case study`}
            >
              <CardArt id={card.id} />
              <span className="ph-card-cta" aria-hidden="true">
                Read the case ↗
              </span>
            </button>
          </div>
        </div>
      ))}

      <div ref={headRef} className="ph-head">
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

      {caseSlug ? (
        <ProjectDossier
          slug={caseSlug}
          origin={caseOrigin}
          art={(id) => <CardArt id={id} />}
          onNavigate={setCaseSlug}
          onClose={() => setCaseSlug(null)}
        />
      ) : null}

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

export function CardArt({ id }: { id: string }) {
  const project = PROJECTS.find((entry) => entry.slug === id);
  if (project?.image) {
    return (
      <div className="ph-art ph-art-shot">
        <Chrome label={project.title.replace(/\s+/g, "")} />
        <span className="ph-shot">
          <Image src={project.image} alt="" fill sizes="(max-width: 760px) 40vw, 20vw" className="ph-shot-img" />
        </span>
        <Caption title={project.title} />
      </div>
    );
  }
  switch (id) {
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
          <Caption title="Netskope" />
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
          <Caption title="MotionPlay" />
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

function Caption({ title }: { title: string }) {
  return (
    <div className="ph-caption">
      <strong>{title}</strong>
    </div>
  );
}
