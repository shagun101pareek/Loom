"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/content/projects";

/** A project's case study, slid in over the current screen. Esc or the scrim closes it. */
export function CaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const sections: Array<[string, string | string[]]> = [
    ["Problem", project.problem],
    ["Solution", project.solution],
    ["Architecture", project.architecture],
    ["Engineering decisions", project.decisions],
    ["Challenges", project.challenges],
  ];

  return (
    <div className="proj-case" role="dialog" aria-modal="true" aria-labelledby="proj-case-title">
      <button type="button" className="proj-case-scrim" aria-label="Close case study" onClick={onClose} />
      <div className={`proj-case-sheet proj-case-${project.tone}`}>
        <div className="proj-case-head">
          <p className="site-kicker">
            {project.number} — {project.category}
          </p>
          <button ref={closeRef} type="button" className="proj-case-close" onClick={onClose}>
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>
        <h3 id="proj-case-title" className="proj-case-title">
          {project.title}
        </h3>
        <p className="proj-case-lede">{project.description}</p>

        <div className="proj-case-body slide-scroll">
          {sections.map(([title, content]) => (
            <section key={title} className="proj-case-section">
              <h4>{title}</h4>
              {Array.isArray(content) ? (
                <ul>
                  {content.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p>{content}</p>
              )}
            </section>
          ))}
          <section className="proj-case-section">
            <h4>Stack</h4>
            <ul className="slide-chips">
              {project.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
