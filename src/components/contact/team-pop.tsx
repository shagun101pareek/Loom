"use client";

import { useEffect, useRef } from "react";
import { useSlideActive, useSlideControl } from "@/components/deck/deck-context";
import { prefersReducedMotion } from "@/lib/animations";
import "./team-pop.css";

const ASK = "Someone’s got to build the cool stuff.";
const ANSWER = "Might as well be me.";

/** Where the question settles (it plays in by itself on arrival). */
const ASKED = 0.42;
/** How long each move takes, whatever the scroll speed (ms). */
const PLAY_IN_MS = 1500;
const ANSWER_MS = 1900;
/** Only called from input handlers, never while rendering. */
const clock = () => performance.now();
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Ease with a little overshoot, so words land with a pop. */
const easeBack = (t: number) => {
  const c = 1.5;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

function Line({ text, className }: { text: string; className: string }) {
  return (
    <p className={className}>
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`} className="tp-w">
          {word}
        </span>
      ))}
    </p>
  );
}

/**
 * Before Contact: a question flies up out of the screen toward you, and on
 * the next scroll it rushes past and the answer pops in. All scroll-driven.
 */
export function TeamPopSlide() {
  const active = useSlideActive();
  const rootRef = useRef<HTMLDivElement>(null);
  /** Progress shown (0 → 1), and the fixed-time move toward `target`. */
  const shown = useRef(0);
  const move = useRef({ from: 0, to: 0, t0: 0, ms: 1 });
  const usedGesture = useRef(-1);
  const busyUntil = useRef(0);

  const playTo = (to: number, ms: number) => {
    move.current = { from: shown.current, to, t0: clock(), ms };
    busyUntil.current = clock() + ms * 0.9;
  };

  /** One scroll = one whole move: question → answer, or back. */
  const advance = (direction: number) => {
    const at = move.current.to;
    if (direction > 0) {
      if (at >= 1) return false;
      playTo(1, ANSWER_MS);
      return true;
    }
    if (at <= ASKED) return false;
    playTo(ASKED, ANSWER_MS * 0.7);
    return true;
  };

  useSlideControl({
    wheel: (delta, gestureStart) => {
      if (gestureStart === usedGesture.current || clock() < busyUntil.current) return true;
      if (!advance(Math.sign(delta))) return false;
      usedGesture.current = gestureStart;
      return true;
    },
    step: (direction) => (clock() < busyUntil.current ? true : advance(direction)),
    enter: (from) => {
      usedGesture.current = -1;
      if (from === "above") {
        // Arriving: the question plays in on its own.
        shown.current = 0;
        playTo(ASKED, PLAY_IN_MS);
        busyUntil.current = 0;
      } else {
        shown.current = 1;
        move.current = { from: 1, to: 1, t0: 0, ms: 1 };
      }
    },
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;
    const reduced = prefersReducedMotion();
    const ask = [...root.querySelectorAll<HTMLElement>(".tp-ask .tp-w")];
    const answer = [...root.querySelectorAll<HTMLElement>(".tp-answer .tp-w")];
    // First visit with nothing played yet: play the question in.
    if (move.current.to === 0 && shown.current === 0) playTo(ASKED, PLAY_IN_MS);

    let frame = 0;
    const paint = (now: number) => {
      const { from, to, t0, ms } = move.current;
      const t = clamp01((now - t0) / ms);
      shown.current = from + (to - from) * easeInOut(t);
      const p = shown.current;
      root.style.setProperty("--p", p.toFixed(4));

      // The question: in from deep behind the screen, then past the viewer.
      ask.forEach((word, i) => {
        const tin = clamp01((p - i * 0.035) / (ASKED - 0.12));
        const tout = clamp01((p - 0.55 - i * 0.015) / 0.18);
        const z = -1600 * (1 - easeBack(tin)) + 1300 * easeOut(tout) ** 1.4;
        const rx = 38 * (1 - easeOut(tin)) - 12 * tout;
        const opacity = clamp01(tin * 1.6) * (1 - clamp01((tout - 0.35) / 0.55));
        word.style.opacity = opacity.toFixed(3);
        word.style.transform = reduced ? "none" : `translateZ(${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`;
        word.style.filter = tout > 0.05 && !reduced ? `blur(${(tout * 8).toFixed(1)}px)` : "none";
      });

      // The answer: pops in once the question is gone.
      answer.forEach((word, i) => {
        const tin = clamp01((p - 0.66 - i * 0.04) / 0.22);
        const z = -1800 * (1 - easeBack(tin));
        const rx = -30 * (1 - easeOut(tin));
        word.style.opacity = clamp01(tin * 1.8).toFixed(3);
        word.style.transform = reduced ? "none" : `translateZ(${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`;
      });

      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return (
    <div ref={rootRef} className="tp">
      <div className="tp-grain" aria-hidden="true" />
      <div className="tp-glow" aria-hidden="true" />
      <div className="tp-stage">
        <Line text={ASK} className="tp-line tp-ask" />
        <Line text={ANSWER} className="tp-line tp-answer" />
      </div>
      <p className="tp-cue" aria-hidden="true">
        <span className="tp-cue-ask">Scroll</span>
        <span className="tp-cue-answer">Keep scrolling, let’s talk</span>
        <span className="tp-cue-arrow">↓</span>
      </p>
      <p className="sr-only">
        {ASK} {ANSWER}
      </p>
    </div>
  );
}
