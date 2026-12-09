"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { FeedbackCard } from "@/components/contact/feedback-card";
import { ContactForm } from "@/components/contact/contact-form";
import { useSlideActive } from "@/components/deck/deck-context";
import { HoneyBee } from "@/components/journey/honey-bee";
import "./contact.css";

const LINKS = [
  { label: "LinkedIn", href: SITE.socials.linkedin },
  { label: "GitHub", href: SITE.socials.github },
  { label: "LeetCode", href: SITE.socials.leetcode },
];

/** The last chapter: a loud invitation, direct lines, and a form. */
export function ContactSlide() {
  const active = useSlideActive();
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<"note" | "feedback">("note");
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
            Interesting problems, ambitious ideas, a role where I can build useful things, or just
            honest feedback on this site. My inbox is open, and I read everything.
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
        </div>

        <div className={`ct-panel is-${tab}`} data-reveal>
          <div className="ct-tabs" role="tablist" aria-label="Write to me">
            <span className="ct-tabs-pill" aria-hidden="true" />
            <button
              type="button"
              role="tab"
              id="ct-tab-note"
              aria-selected={tab === "note"}
              aria-controls="ct-pane-note"
              onClick={() => setTab("note")}
            >
              Drop a note
            </button>
            <button
              type="button"
              role="tab"
              id="ct-tab-feedback"
              aria-selected={tab === "feedback"}
              aria-controls="ct-pane-feedback"
              onClick={() => setTab("feedback")}
            >
              Leave feedback
            </button>
          </div>

          {/* Both panes share one cell, so switching never changes the card's size. */}
          <div className="ct-panes">
            <div
              id="ct-pane-note"
              role="tabpanel"
              aria-labelledby="ct-tab-note"
              className="ct-pane"
              inert={tab !== "note"}
            >
              <p className="ct-pane-lede">An idea, a role, a question. It lands straight in my inbox.</p>
              <ContactForm />
            </div>
            <div
              id="ct-pane-feedback"
              role="tabpanel"
              aria-labelledby="ct-tab-feedback"
              className="ct-pane"
              inert={tab !== "feedback"}
            >
              <FeedbackCard />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
