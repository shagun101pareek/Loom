"use client";

import { useState, type CSSProperties } from "react";
import { CHAPTERS, SITE } from "@/content/site";

type SiteNavProps = {
  /** Hidden on the name lockup; shown once the doors open onto About. */
  visible: boolean;
  activeChapter: number;
  onSelect: (chapterId: string) => void;
};

/** Top bar for the one-page deck: every link moves to a chapter, the URL never changes. */
export function SiteNav({ visible, activeChapter, onSelect }: SiteNavProps) {
  const [open, setOpen] = useState(false);

  if (!visible) return null;

  const select = (chapterId: string) => {
    setOpen(false);
    onSelect(chapterId);
  };

  return (
    <header className="site-nav is-scrolled">
      <div className="site-nav-inner">
        <button
          type="button"
          className="site-wordmark"
          aria-label="Back to the start — Shagun Pareek"
          onClick={() => select(CHAPTERS[0].id)}
        >
          <span className="site-wordmark-full">{SITE.name}</span>
          <span className="site-wordmark-short" aria-hidden="true">
            SP
          </span>
        </button>

        <nav className="site-nav-links" aria-label="Primary">
          {CHAPTERS.map((chapter, index) => (
            <button
              key={chapter.id}
              type="button"
              className={`site-nav-link${index === activeChapter ? " is-active" : ""}`}
              aria-current={index === activeChapter ? "step" : undefined}
              onClick={() => select(chapter.id)}
            >
              {chapter.label}
              <span className="site-nav-dot" aria-hidden="true" />
            </button>
          ))}
        </nav>

        <div className="site-nav-meta">
          <span className="site-status" title={SITE.availability}>
            <span className="site-status-dot" aria-hidden="true" />
            <span className="site-status-text">Available</span>
          </span>

          <button
            type="button"
            className={`site-nav-toggle${open ? " is-open" : ""}`}
            aria-expanded={open}
            aria-controls="site-mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="site-mobile-nav"
        className={`site-mobile${open ? " is-open" : ""}`}
        hidden={!open}
      >
        <nav className="site-mobile-links" aria-label="Mobile">
          {CHAPTERS.map((chapter, index) => (
            <button
              key={chapter.id}
              type="button"
              className={`site-mobile-link${index === activeChapter ? " is-active" : ""}`}
              style={{ "--i": index } as CSSProperties}
              onClick={() => select(chapter.id)}
            >
              <span className="site-mobile-index">{chapter.index}</span>
              {chapter.label}
            </button>
          ))}
        </nav>
        <p className="site-mobile-status">
          <span className="site-status-dot" aria-hidden="true" />
          {SITE.availability}
        </p>
      </div>
    </header>
  );
}
