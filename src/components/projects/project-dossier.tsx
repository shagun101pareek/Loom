"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import { PROJECTS } from "@/content/projects";
import { prefersReducedMotion } from "@/lib/animations";
import "./project-dossier.css";

export type DossierOrigin = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type Props = {
  slug: string;
  /** The clicked card's box (relative to the Projects slide), so the file opens out of it. */
  origin: DossierOrigin | null;
  /** The card artwork, drawn large in the file. */
  art: (id: string) => ReactNode;
  onNavigate: (slug: string) => void;
  onClose: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A small fellow who stands by the close button and points at it, because a
 * full-screen file can make the way out easy to miss.
 */
function ExitGuide() {
  return (
    <svg className="pd-guide" viewBox="0 0 64 56" aria-hidden="true">
      <g className="pd-guide-body">
        <ellipse cx="26" cy="53" rx="14" ry="2.4" className="pd-guide-shadow" />
        <path d="M10 36c0-12 7-22 16-22s16 10 16 22c0 9-7 14-16 14s-16-5-16-14z" className="pd-guide-blob" />
        <path d="M26 14c-1-4 1-8 4-9" className="pd-guide-sprout" />
        <circle cx="31" cy="4.5" r="2.6" className="pd-guide-bud" />
        <g className="pd-guide-eyes">
          <ellipse cx="21" cy="31" rx="3.6" ry="4.4" fill="#fff" />
          <ellipse cx="32" cy="31" rx="3.6" ry="4.4" fill="#fff" />
          <circle cx="23" cy="31.5" r="2" fill="#141217" />
          <circle cx="34" cy="31.5" r="2" fill="#141217" />
        </g>
        <path d="M22 40q5 4 10 0" className="pd-guide-mouth" />
        <circle cx="16" cy="38" r="2" className="pd-guide-cheek" />
        <circle cx="37" cy="38" r="2" className="pd-guide-cheek" />
        <g className="pd-guide-arm">
          <path d="M41 34q8-2 14-8" />
          <path d="M55 26l3-4M55 26l4 0" />
        </g>
      </g>
    </svg>
  );
}

/**
 * A project's case file: it opens out of the clicked card into a full-screen
 * dossier, big title and preview on the left, the brief on the right.
 * ← / → flip between projects, Esc closes.
 */
export function ProjectDossier({
  slug,
  origin,
  art,
  onNavigate,
  onClose,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  /** The guide by the close button reacts when you reach for it. */
  const [leaving, setLeaving] = useState(false);
  /** When the file opened: content waits for the sheet before rising in. */
  const openedAt = useRef(0);

  const index = Math.max(
    0,
    PROJECTS.findIndex((p) => p.slug === slug),
  );
  const project = PROJECTS[index];
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  const clipFrom = () => {
    const root = rootRef.current;
    if (!root || !origin) return "inset(50% 50% 50% 50% round 1rem)";
    const box = root.getBoundingClientRect();
    const right = Math.max(0, box.width - origin.left - origin.width);
    const bottom = Math.max(0, box.height - origin.top - origin.height);
    return `inset(${origin.top}px ${right}px ${bottom}px ${origin.left}px round 0.8rem)`;
  };

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const sheet = sheetRef.current;
    if (!sheet || prefersReducedMotion()) {
      onClose();
      return;
    }
    gsap
      .timeline({ onComplete: onClose })
      .to(sheet.querySelectorAll("[data-pd-in]"), {
        autoAlpha: 0,
        y: -12,
        duration: 0.2,
        stagger: 0.02,
      })
      .to(
        sheet,
        { clipPath: clipFrom(), duration: 0.55, ease: "expo.inOut" },
        0.08,
      )
      .to(
        rootRef.current?.querySelector(".pd-scrim") ?? [],
        { autoAlpha: 0, duration: 0.4 },
        0.2,
      );
  };

  // Open out of the card.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .fromTo(
          ".pd-scrim",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.4 },
          0,
        )
        .fromTo(
          sheet,
          { clipPath: clipFrom() },
          {
            clipPath: "inset(0px 0px 0px 0px round 0rem)",
            duration: 0.85,
            ease: "expo.inOut",
            clearProps: "clipPath",
          },
          0,
        );
    }, rootRef);
    closeRef.current?.focus({ preventScroll: true });
    return () => ctx.revert();
    // Only on mount: flipping between projects swaps content, not the sheet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Each project's content rises in; the file scrolls back to the top.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const sheet = sheetRef.current;
    if (!sheet || prefersReducedMotion()) return;
    if (!openedAt.current) openedAt.current = performance.now();
    const wait = Math.max(
      0,
      0.45 - (performance.now() - openedAt.current) / 1000,
    );
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-pd-in]",
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.045,
          delay: wait + 0.05,
        },
      );
      gsap.fromTo(
        ".pd-title-line > span",
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 0.9,
          ease: "power4.out",
          stagger: 0.06,
          delay: wait,
        },
      );
    }, sheet);
    return () => ctx.revert();
  }, [slug]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") onNavigate(next.slug);
      if (event.key === "ArrowLeft") onNavigate(prev.slug);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const words = project.title.split(" ");
  const liveHost = project.links
    .find((link) => link.label === "Live")
    ?.href.replace(/^https?:\/\//, "");

  return (
    <div
      ref={rootRef}
      className="pd"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pd-title"
      style={{ "--acc": project.accent } as CSSProperties}
    >
      <button
        type="button"
        className="pd-scrim"
        aria-label="Close case file"
        tabIndex={-1}
        onClick={close}
      />

      <div ref={sheetRef} className="pd-sheet">
        <header className="pd-bar">
          <div className="pd-bar-nav">
            <button
              type="button"
              onClick={() => onNavigate(prev.slug)}
              aria-label={`Previous: ${prev.title}`}
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => onNavigate(next.slug)}
              aria-label={`Next: ${next.title}`}
            >
              →
            </button>
          </div>

          <div className={`pd-exit${leaving ? " is-leaving" : ""}`}>
            <p className="pd-guide-say" aria-hidden="true">
              {leaving ? "Leaving already? Come back soon!" : "Psst! The way out is right here"}
            </p>
            <ExitGuide />
            <button
              ref={closeRef}
              type="button"
              className="pd-close"
              onClick={close}
              onPointerEnter={() => setLeaving(true)}
              onPointerLeave={() => setLeaving(false)}
              aria-label="Close project"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </header>

        <div ref={scrollRef} className="pd-scroll">
          <div key={project.slug} className="pd-grid">
            <aside className="pd-hero">
              <h3 id="pd-title" className="pd-title">
                {words.map((word, i) => (
                  <span key={`${word}-${i}`} className="pd-title-line">
                    <span>
                      {word}
                      {i === words.length - 1 ? (
                        <i className="pd-period" aria-hidden="true" />
                      ) : null}
                    </span>
                  </span>
                ))}
              </h3>
              <p className="pd-tagline" data-pd-in>
                {project.tagline}
              </p>
              {project.comingSoon ? (
                <p className="pd-soon" data-pd-in>
                  <span aria-hidden="true" /> Coming soon · still being polished
                </p>
              ) : null}

              <div className="pd-preview" data-pd-in aria-hidden="true">
                {project.image ? (
                  <div className="pd-shot">
                    <span className="pd-shot-bar">
                      <i />
                      <i />
                      <i />
                      <span>{liveHost ?? project.title}</span>
                    </span>
                    <span className="pd-shot-frame">
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(max-width: 900px) 90vw, 40vw"
                        className="pd-shot-img"
                      />
                    </span>
                  </div>
                ) : (
                  <div className="pd-preview-card">{art(project.slug)}</div>
                )}
              </div>

              <div className="pd-links" data-pd-in>
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="pd-link"
                  >
                    {link.label} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </aside>

            <div className="pd-body">
              <p className="pd-lede" data-pd-in>
                {project.description}
              </p>

              <section className="pd-duo" data-pd-in>
                <article className="pd-card pd-problem">
                  <p className="pd-label">
                    The problem
                  </p>
                  <p>{project.problem}</p>
                </article>
                <span className="pd-duo-arrow" aria-hidden="true">
                  →
                </span>
                <article className="pd-card pd-answer">
                  <p className="pd-label">
                    The answer
                  </p>
                  <p>{project.solution}</p>
                </article>
              </section>

              <section className="pd-sec" data-pd-in>
                <h4 className="pd-label">
                  How it&apos;s built
                </h4>
                <ol className="pd-pipe">
                  {project.architecture.map((line, i) => (
                    <li key={line}>
                      <span className="pd-pipe-node" aria-hidden="true">
                        {pad(i + 1)}
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {project.decisions.length ? (
                <section className="pd-sec" data-pd-in>
                  <h4 className="pd-label">
                    Calls I made
                  </h4>
                  <ul className="pd-calls">
                    {project.decisions.map((line, i) => (
                      <li
                        key={line}
                        style={
                          {
                            "--tilt": `${i % 2 ? 1.2 : -1.2}deg`,
                          } as CSSProperties
                        }
                      >
                        <span aria-hidden="true">#{i + 1}</span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {project.challenges.length ? (
                <section className="pd-sec" data-pd-in>
                  <h4 className="pd-label">
                    What fought back
                  </h4>
                  <ul className="pd-fights">
                    {project.challenges.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section className="pd-sec" data-pd-in>
                <h4 className="pd-label">
                  Built with
                </h4>
                <ul className="pd-stack">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </section>

              <button
                type="button"
                className="pd-next"
                data-pd-in
                onClick={() => onNavigate(next.slug)}
              >
                <small>Up next</small>
                <strong>
                  {next.title} <span aria-hidden="true">→</span>
                </strong>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
