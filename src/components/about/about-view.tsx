"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/animations";
import { SITE } from "@/content/site";

export type AboutAssets = {
  portraitSrc: string | null;
  gallery: [boolean, boolean, boolean];
  /** Journey chapter id → photo URL, or null when no file is in public/journey. */
  journeyPhotos: Record<string, string | null>;
};

/**
 * About, the magazine cover, one screen.
 * Drop a cutout at public/about/portrait.png (preferred) or portrait.jpg.
 */
export function AboutCover({ assets }: { assets: AboutAssets }) {
  const portraitRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Line the two text columns up with the edges of the ABOUT ME lettering.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const title = section?.querySelector<HTMLElement>(".about-cover-title");
    if (!section || !title) return;
    const align = () => {
      const box = section.getBoundingClientRect();
      const t = title.getBoundingClientRect();
      if (t.width < 2) return;
      section.style.setProperty("--title-left", `${Math.max(0, t.left - box.left)}px`);
      section.style.setProperty("--title-right", `${Math.max(0, box.right - t.right)}px`);
    };
    align();
    document.fonts?.ready.then(align);
    const observer = new ResizeObserver(align);
    observer.observe(section);
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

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
      ref={sectionRef}
      className="about-cover"
      aria-labelledby="about-cover-heading"
    >

      <div className="about-cover-top">
        <a
          href={SITE.resumeUrl ?? "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="about-resume"
          data-about-anim
          data-about-top
        >
          <span className="about-resume-dot" aria-hidden="true" />
          View my résumé
          <span aria-hidden="true">↗</span>
        </a>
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

      {/* Stroke title over the portrait, stencil edge where type crosses the figure */}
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
          <p className="about-cover-blurb-lead">Hi, I&apos;m Shagun.</p>
          <p>
            I&apos;ve always been curious about how things work. I guess
            that&apos;s what took me from studying living systems in
            biotechnology to building digital ones with code.
          </p>
          <p>
            I&apos;m someone who gets a little too curious about an idea,
            enjoys figuring things out, and probably won&apos;t stop until
            I&apos;ve made something out of it. What started as exploring
            computer science slowly became a career, but the curiosity that got
            me here hasn&apos;t changed.
          </p>
        </article>

        <article
          className="about-cover-blurb about-cover-blurb-right"
          data-about-anim
          data-about-right
        >
          <p className="about-cover-blurb-lead">A little about what I do.</p>
          <p>
            These days, I spend my time building things, solving problems,
            experimenting with ideas, and occasionally wondering why something
            worked perfectly five minutes ago.
          </p>
          <p>
            I&apos;ve had the chance to build products at Unacademy and Stance
            Health, working on systems that people actually rely on. But beyond
            the technologies and milestones, what I enjoy most is taking
            something complicated and making it feel simple.
          </p>
        </article>
      </div>
    </section>
    </div>
  );
}
