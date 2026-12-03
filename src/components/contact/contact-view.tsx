"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { ContactForm } from "@/components/contact/contact-form";
import { useDeck, useSlideActive } from "@/components/deck/deck-context";
import { HoneyBee } from "@/components/journey/honey-bee";
import "./contact.css";

const LINKS = [
  { label: "LinkedIn", href: SITE.socials.linkedin },
  { label: "GitHub", href: SITE.socials.github },
  { label: "LeetCode", href: SITE.socials.leetcode },
];

/** The last chapter: a loud invitation, direct lines, and a form. */
export function ContactSlide() {
  const deck = useDeck();
  const active = useSlideActive();
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState("");
  const year = new Date().getFullYear();

  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  // A glow that follows the cursor, and buttons that lean toward it.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let magnet: HTMLElement | null = null;
    const onMove = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      root.style.setProperty("--mx", `${event.clientX - box.left}px`);
      root.style.setProperty("--my", `${event.clientY - box.top}px`);

      const hit = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-magnetic]") : null;
      if (magnet && magnet !== hit) magnet.style.transform = "";
      magnet = hit;
      if (hit) {
        const r = hit.getBoundingClientRect();
        const x = (event.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (event.clientY - (r.top + r.height / 2)) * 0.35;
        hit.style.transform = `translate(${x}px, ${y}px)`;
      }
    };
    const onLeave = () => {
      if (magnet) magnet.style.transform = "";
      magnet = null;
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [active]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <div ref={rootRef} className="ct">
      <div className="ct-glow" aria-hidden="true" />
      <div className="ct-grain" aria-hidden="true" />
      <div className="ct-marquee" aria-hidden="true">
        <div className="ct-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy}>LET&apos;S BUILD SOMETHING ✦ LET&apos;S BUILD SOMETHING ✦&nbsp;</span>
          ))}
        </div>
      </div>

      <div className="ct-main">
        <div className="ct-left">
          <p className="ct-kicker" data-reveal>
            <span className="ct-dot" aria-hidden="true" /> 05 / Contact — have something in mind?
          </p>
          <h2 className="ct-title" data-reveal>
            <span>GOT AN IDEA?</span>
            <span>
              LET&apos;S <span className="ct-outline">TALK</span>
              <span className="ct-period" aria-hidden="true" />
              <span className="ct-bee" aria-hidden="true">
                <span className="bee-bob">
                  <HoneyBee />
                </span>
              </span>
            </span>
          </h2>
          <p className="ct-lede" data-reveal>
            Interesting problems, ambitious ideas, or a role where I can build useful
            things — my inbox is open.
          </p>

          <div className="ct-email-row" data-reveal>
            <button type="button" className="ct-email" onClick={copyEmail} data-magnetic>
              <span className="ct-email-addr">{SITE.email}</span>
              <span className={`ct-email-chip${copied ? " is-copied" : ""}`}>
                {copied ? "Copied ✓" : "Copy"}
              </span>
            </button>
          </div>

          <ul className="ct-links" data-reveal>
            {LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="ct-link" data-magnetic>
                  {link.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            {SITE.resumeUrl ? (
              <li>
                <a href={SITE.resumeUrl} target="_blank" rel="noopener noreferrer" className="ct-link" data-magnetic>
                  Resume <span aria-hidden="true">↓</span>
                </a>
              </li>
            ) : null}
          </ul>

          <p className="ct-status" data-reveal>
            <span className="ct-status-dot" aria-hidden="true" /> {SITE.availability}
            {clock ? <span className="ct-status-time"> · my time {clock}</span> : null}
          </p>
        </div>

        <div className="ct-form-card" data-reveal>
          <p className="ct-form-title">Or drop a note</p>
          <ContactForm />
        </div>
      </div>

      <footer className="ct-foot">
        <span>© {year} {SITE.name}</span>
        <span className="ct-foot-mid">Designed &amp; built by hand — Next.js, GSAP and one honeybee.</span>
        <button type="button" className="ct-top" onClick={() => deck.goTo(0)}>
          Back to the start <span aria-hidden="true">↑</span>
        </button>
      </footer>
    </div>
  );
}
