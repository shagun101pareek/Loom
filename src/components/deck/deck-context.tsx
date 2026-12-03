"use client";

import { createContext, useContext, useEffect, useRef } from "react";

/**
 * A slide can take over input before the deck moves on — the Journey uses this
 * to turn the wheel into the bee's flight. Each handler returns true when it
 * used the input, false to let the deck change slide.
 */
export type SlideControl = {
  /** `gestureStart` is when the current wheel/touch gesture began (performance.now()). */
  wheel?: (delta: number, gestureStart: number) => boolean;
  /** Arrow keys / page keys: 1 = forward, -1 = back. */
  step?: (direction: 1 | -1) => boolean;
  /** Called as the slide comes in: from "above" means the reader moved forward. */
  enter?: (from: "above" | "below") => void;
};

type DeckApi = {
  index: number;
  register: (slide: number, control: SlideControl) => () => void;
  goTo: (slide: number) => void;
  goToChapter: (chapterId: string) => void;
};

export const DeckContext = createContext<DeckApi | null>(null);
export const SlideIndexContext = createContext(-1);

export function useDeck() {
  const deck = useContext(DeckContext);
  if (!deck) throw new Error("useDeck must be used inside <Deck>");
  return deck;
}

/** Whether the slide this component lives in is the one on screen. */
export function useSlideActive() {
  const deck = useContext(DeckContext);
  const slide = useContext(SlideIndexContext);
  return deck != null && deck.index === slide;
}

/** Register input handlers for the enclosing slide. Handlers may change every render. */
export function useSlideControl(control: SlideControl) {
  const deck = useContext(DeckContext);
  const slide = useContext(SlideIndexContext);
  const latest = useRef(control);

  useEffect(() => {
    latest.current = control;
  });

  useEffect(() => {
    if (!deck || slide < 0) return;
    return deck.register(slide, {
      wheel: (delta, start) => latest.current.wheel?.(delta, start) ?? false,
      step: (direction) => latest.current.step?.(direction) ?? false,
      enter: (from) => latest.current.enter?.(from),
    });
    // `deck.register` is stable; re-register only if the slide changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide]);
}
