"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { AboutAssets } from "@/components/about/about-view";
import { Deck } from "@/components/deck/deck";
import { LandingHero } from "@/components/landing-hero";
import { LandingWater } from "@/components/landing-water";

gsap.registerPlugin(ScrollTrigger);

/**
 * After the girl intro, the name lockup waits on `/`.
 * First intentional scroll-down opens the doors onto the real About
 * page (already mounted underneath), URL stays `/`, no route change,
 * no second About entrance animation, and doors do not close again.
 */
export function SplitRevealTransition({
  aboutAssets,
}: {
  aboutAssets: AboutAssets;
}) {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [doorsGone, setDoorsGone] = useState(false);

  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.homePhase;
    };
  }, []);

  useLayoutEffect(() => {
    if (doorsGone) {
      // Doors gone always means About is showing (also restores the phase
      // after StrictMode's simulated unmount clears it in dev).
      document.documentElement.dataset.homePhase = "about";
      return;
    }

    const left = leftRef.current;
    const right = rightRef.current;
    if (!left || !right) return;

    const syncViewport = () => {
      document.documentElement.style.setProperty(
        "--split-vh",
        `${window.innerHeight}px`,
      );
    };

    syncViewport();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let armed = false;
    let opening = false;
    let revealed = false;
    let wheelAcc = 0;
    let touchY: number | null = null;
    let openTween: gsap.core.Tween | null = null;

    const applyOpen = (progress: number) => {
      const opened = Math.min(1, Math.max(0, progress));
      if (opened <= 0) {
        gsap.set([left, right], { clearProps: "transform" });
        return;
      }
      gsap.set(left, { xPercent: -100 * opened, force3D: true });
      gsap.set(right, { xPercent: 100 * opened, force3D: true });
    };

    const finishReveal = () => {
      if (revealed) return;
      revealed = true;
      applyOpen(1);
      document.documentElement.dataset.homePhase = "about";
      setDoorsGone(true);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    const openDoors = () => {
      if (opening || revealed || !armed) return;
      opening = true;
      wheelAcc = 0;
      document.documentElement.dataset.homePhase = "opening";

      if (reduce) {
        finishReveal();
        return;
      }

      openTween?.kill();
      openTween = gsap.to([left, right], {
        xPercent: (i) => (i === 0 ? -100 : 100),
        duration: 0.95,
        ease: "power3.inOut",
        force3D: true,
        onComplete: finishReveal,
      });
    };

    const onWheel = (event: WheelEvent) => {
      if (!armed || revealed) return;
      if (opening) {
        event.preventDefault();
        return;
      }
      if (event.deltaY <= 0) {
        wheelAcc = Math.max(0, wheelAcc + event.deltaY);
        return;
      }
      event.preventDefault();
      wheelAcc += event.deltaY;
      if (wheelAcc > 28) openDoors();
    };

    const onTouchStart = (event: TouchEvent) => {
      if (!armed || revealed) return;
      touchY = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!armed || revealed || touchY == null) return;
      if (opening) {
        event.preventDefault();
        return;
      }
      const y = event.touches[0]?.clientY;
      if (y == null) return;
      if (touchY - y > 36) {
        event.preventDefault();
        openDoors();
      }
    };

    const arm = () => {
      if (armed) return;
      armed = true;
      document.documentElement.dataset.homePhase = "lockup";
      window.scrollTo(0, 0);
      applyOpen(0);
      delete document.documentElement.dataset.split;
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
    };

    const onIntro = () => {
      syncViewport();
      const state = document.documentElement.dataset.intro;
      if (state === "done" || state === "reduced") arm();
    };

    const introWatch = new MutationObserver(onIntro);
    introWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-intro"],
    });
    onIntro();

    const onResize = () => syncViewport();
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);

    return () => {
      introWatch.disconnect();
      openTween?.kill();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      delete document.documentElement.dataset.split;
    };
  }, [doorsGone]);

  return (
    <div className="home-continuum">
      <div className="home-about-layer">
        <Deck aboutAssets={aboutAssets} />
      </div>

      {!doorsGone ? (
        <div className="home-doors-overlay" aria-hidden="true">
          <div ref={leftRef} className="split-panel split-panel-left">
            <div className="split-panel-sheet">
              <LandingHero />
            </div>
          </div>
          <div ref={rightRef} className="split-panel split-panel-right">
            <div className="split-panel-sheet">
              <LandingHero />
            </div>
          </div>
          <LandingWater />
        </div>
      ) : null}

      <div className="landing-fallback">
        <LandingHero settle={false} />
      </div>

      <noscript>
        <style>
          {`.home-doors-overlay{display:none}.landing-fallback{display:flex}`}
        </style>
      </noscript>
    </div>
  );
}
