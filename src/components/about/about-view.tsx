"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useDeck } from "@/components/deck/deck-context";
import { prefersReducedMotion } from "@/lib/animations";

export type AboutAssets = {
  portraitSrc: string | null;
  gallery: [boolean, boolean, boolean];
};

/**
 * About — the magazine cover, one screen.
 * Drop a cutout at public/about/portrait.png (preferred) or portrait.jpg.
 */
export function AboutCover({ assets }: { assets: AboutAssets }) {
  const deck = useDeck();
  const portraitRef = useRef<HTMLDivElement>(null);

  // The portrait leans gently with the cursor.
  useLayoutEffect(() => {
    const portrait = portraitRef.current;
    if (!portrait || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const onMove = (event: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (event.clientX / innerWidth - 0.5) * 10;
      const y = (event.clientY / innerHeight - 0.5) * 7;
      gsap.to(portrait, {
        x,
        y,
        duration: 1,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      gsap.set(portrait, { clearProps: "x,y" });
    };
  }, []);

  return (
    <div className="about-page about-slide">
    <section
              className="about-cover"
      aria-labelledby="about-cover-heading"
    >
      <div className="about-cover-top">
        <p className="about-cover-label" data-about-anim data-about-top>
          A little about me
        </p>
        <button
          type="button"
          className="about-cover-scroll"
          data-about-anim
          data-about-top
          aria-label="Next: my journey"
          onClick={() => deck.goTo(deck.index + 1)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Solid title behind the portrait */}
      <h1 id="about-cover-heading" className="about-cover-title" aria-label="About me">
        <span className="about-cover-word-mask">
          <span data-about-anim data-about-word>
            ABOUT&nbsp;ME
          </span>
        </span>
      </h1>

      <div className="about-cover-portrait-slot">
        <div
          ref={portraitRef}
          className="about-cover-portrait"
          data-about-anim
          data-about-portrait
        >
          {assets.portraitSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={assets.portraitSrc}
              alt="Portrait of Shagun Pareek"
              className="about-cover-portrait-img"
              draggable={false}
            />
          ) : (
            <div className="about-cover-portrait-fallback">
              <span>Add your cutout</span>
              <small>public/about/portrait.png</small>
            </div>
          )}
        </div>
      </div>

      {/* Stroke title over the portrait — stencil edge where type crosses the figure */}
      <p className="about-cover-title about-cover-title-stroke" aria-hidden="true">
        <span className="about-cover-word-mask">
          <span data-about-anim data-about-word>
            ABOUT&nbsp;ME
          </span>
        </span>
      </p>

      <div className="about-cover-bottom">
        <article
          className="about-cover-blurb about-cover-blurb-left"
          data-about-anim
          data-about-left
        >
          <p className="about-cover-blurb-label">The person behind the code</p>
          <p className="about-cover-blurb-lead">
            Hi, I&apos;m Shagun Pareek.
          </p>
          <p>
            A developer by profession, a curious mind by nature. I enjoy
            turning ideas into thoughtful digital experiences and figuring out
            how things work beneath the surface.
          </p>
        </article>

        <article
          className="about-cover-blurb about-cover-blurb-right"
          data-about-anim
          data-about-right
        >
          <p className="about-cover-blurb-label">What I do</p>
          <p>
            I&apos;m a Full-Stack Developer who enjoys working across the
            entire product experience — from intuitive interfaces to backend
            systems and everything in between.
          </p>
          <p>
            I like building things that are functional, thoughtful, and a
            little different.
          </p>
        </article>
      </div>
    </section>
    </div>
  );
}
