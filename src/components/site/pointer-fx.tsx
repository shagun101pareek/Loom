"use client";

import { useEffect } from "react";

/**
 * One delegated listener for the small pointer effects used across chapters:
 * `data-spotlight` follows the cursor with a warm glow, `data-tilt` leans toward it.
 */
export function PointerFx() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches) return;

    let lit: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;

    const release = (el: HTMLElement | null, cls: string) => {
      if (!el) return;
      el.classList.remove(cls);
      if (cls === "is-tilting") {
        el.style.removeProperty("--tilt-x");
        el.style.removeProperty("--tilt-y");
      }
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;

      const spot = target?.closest<HTMLElement>("[data-spotlight]") ?? null;
      if (spot !== lit) {
        release(lit, "is-lit");
        lit = spot;
        lit?.classList.add("is-lit");
      }
      if (spot) {
        const box = spot.getBoundingClientRect();
        spot.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
        spot.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
      }

      if (reduced.matches) return;
      const tilt = target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tilt !== tilted) {
        release(tilted, "is-tilting");
        tilted = tilt;
        tilted?.classList.add("is-tilting");
      }
      if (tilt) {
        const box = tilt.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        tilt.style.setProperty("--tilt-x", `${(-y * 7).toFixed(2)}deg`);
        tilt.style.setProperty("--tilt-y", `${(x * 9).toFixed(2)}deg`);
      }
    };

    const onLeave = () => {
      release(lit, "is-lit");
      release(tilted, "is-tilting");
      lit = null;
      tilted = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return null;
}
