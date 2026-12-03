"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { CHAPTERS, type ChapterId } from "@/content/site";
import {
  DeckContext,
  SlideIndexContext,
  type SlideControl,
} from "@/components/deck/deck-context";
import { AboutCover, type AboutAssets } from "@/components/about/about-view";
import { JourneyView } from "@/components/journey/journey-view";
import { ProjectsHero } from "@/components/projects/projects-hero";
import { StackBuildSlide, StackSlide } from "@/components/stack/stack-view";
import { ContactSlide } from "@/components/contact/contact-view";
import { SiteNav } from "@/components/site/site-nav";
import "./deck.css";

/** Must match the track transition in deck.css. */
const TRANSITION_MS = 1050;
/** A pause longer than this between wheel events starts a new gesture. */
const GESTURE_GAP_MS = 200;
/** Wheel travel (px) within one fresh gesture needed to change slide. */
const WHEEL_THRESHOLD = 30;
const SWIPE_THRESHOLD = 50;

type Slide = {
  key: string;
  chapter: ChapterId;
  tone: "dark" | "light";
  node: ReactNode;
};

/**
 * The whole site on one URL: a vertical stack of full-screen slides.
 * Wheel, swipe, arrow keys, the nav and the rail move between them; nothing
 * inside the document scrolls. A slide may take over input (see useSlideControl).
 */
export function Deck({ aboutAssets }: { aboutAssets: AboutAssets }) {
  const slides = useMemo<Slide[]>(
    () => [
      { key: "about-cover", chapter: "about", tone: "dark", node: <AboutCover assets={aboutAssets} /> },
      { key: "journey", chapter: "journey", tone: "dark", node: <JourneyView /> },
      { key: "projects-hero", chapter: "projects", tone: "dark", node: <ProjectsHero /> },
      { key: "stack", chapter: "stack", tone: "dark", node: <StackSlide /> },
      { key: "stack-build", chapter: "stack", tone: "dark", node: <StackBuildSlide /> },
      { key: "contact", chapter: "contact", tone: "dark", node: <ContactSlide /> },
    ],
    [aboutAssets],
  );

  const [index, setIndex] = useState(0);
  const enabled = useSyncExternalStore(subscribeHomePhase, isAboutPhase, () => false);
  const rootRef = useRef<HTMLDivElement>(null);
  const controls = useRef(new Map<number, SlideControl>());
  const indexRef = useRef(0);
  const lockUntil = useRef(0);
  const blockGesture = useRef(true);

  const register = useCallback((slide: number, control: SlideControl) => {
    controls.current.set(slide, control);
    return () => {
      if (controls.current.get(slide) === control) controls.current.delete(slide);
    };
  }, []);

  const goTo = useCallback(
    (target: number) => {
      const next = Math.min(slides.length - 1, Math.max(0, target));
      const current = indexRef.current;
      if (next === current) return;
      controls.current.get(next)?.enter?.(next > current ? "above" : "below");
      indexRef.current = next;
      lockUntil.current = performance.now() + TRANSITION_MS;
      blockGesture.current = true;
      setIndex(next);
    },
    [slides.length],
  );

  const goToChapter = useCallback(
    (chapterId: string) => {
      const target = slides.findIndex((slide) => slide.chapter === chapterId);
      if (target >= 0) goTo(target);
    },
    [goTo, slides],
  );

  const api = useMemo(
    () => ({ index, register, goTo, goToChapter }),
    [index, register, goTo, goToChapter],
  );

  // Stagger order for entrance reveals, per slide.
  useLayoutEffect(() => {
    rootRef.current?.querySelectorAll<HTMLElement>("[data-deck-slide]").forEach((slide) => {
      slide.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el, i) => {
        el.style.setProperty("--r", String(i));
      });
    });
  }, []);

  // Input: wheel, touch, keys. Only once the doors have opened onto About.
  useEffect(() => {
    if (!enabled) return;
    // Swallow the tail of the gesture that opened the doors.
    lockUntil.current = performance.now() + 700;
    blockGesture.current = true;

    let lastWheel = 0;
    let gestureStart = 0;
    let travel = 0;

    const tryControl = (delta: number, start: number) =>
      controls.current.get(indexRef.current)?.wheel?.(delta, start) ?? false;

    const onWheel = (event: WheelEvent) => {
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = event.deltaY * unit;
      if (delta === 0) return;
      if (scrollsInside(event.target, delta)) return;
      event.preventDefault();

      const now = performance.now();
      const fresh = now - lastWheel > GESTURE_GAP_MS;
      lastWheel = now;
      if (fresh) {
        gestureStart = now;
        travel = 0;
      }

      if (now < lockUntil.current) {
        // A new gesture during the slide transition is the reader, not momentum.
        if (fresh) blockGesture.current = false;
        return;
      }
      if (blockGesture.current) {
        if (!fresh) return;
        blockGesture.current = false;
      }

      if (tryControl(delta, gestureStart)) {
        travel = 0;
        return;
      }
      travel += delta;
      if (Math.abs(travel) >= WHEEL_THRESHOLD) goTo(indexRef.current + Math.sign(travel));
    };

    let touchStartY: number | null = null;
    let touchLastY = 0;
    let touchStart = 0;
    let touchUsed = false;

    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? null;
      touchLastY = touchStartY ?? 0;
      touchStart = performance.now();
      touchUsed = false;
    };

    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY;
      if (touchStartY == null || y == null) return;
      const delta = (touchLastY - y) * 1.6;
      touchLastY = y;
      if (scrollsInside(event.target, delta)) return;
      if (event.cancelable) event.preventDefault();
      if (performance.now() < lockUntil.current) return;
      touchUsed = tryControl(delta, touchStart);
    };

    const onTouchEnd = () => {
      if (touchStartY == null) return;
      const total = touchStartY - touchLastY;
      touchStartY = null;
      if (performance.now() < lockUntil.current || touchUsed) return;
      if (Math.abs(total) >= SWIPE_THRESHOLD) goTo(indexRef.current + Math.sign(total));
    };

    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select"))
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      let direction: 1 | -1 | null = null;
      if (["ArrowDown", "PageDown"].includes(event.key) || (event.key === " " && !event.shiftKey)) direction = 1;
      if (["ArrowUp", "PageUp"].includes(event.key) || (event.key === " " && event.shiftKey)) direction = -1;
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        goTo(event.key === "Home" ? 0 : slides.length - 1);
        return;
      }
      if (direction == null) return;
      // Space on a focused button should still press it.
      if (event.key === " " && target instanceof HTMLElement && target.closest("button, a")) return;
      event.preventDefault();
      if (performance.now() < lockUntil.current) return;
      if (controls.current.get(indexRef.current)?.step?.(direction)) return;
      goTo(indexRef.current + direction);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [enabled, goTo, slides.length]);

  const slide = slides[index];
  const chapterIndex = CHAPTERS.findIndex((chapter) => chapter.id === slide.chapter);
  const chapterSlides = slides.filter((entry) => entry.chapter === slide.chapter);
  const withinChapter = chapterSlides.findIndex((entry) => entry.key === slide.key);
  const next = slides[index + 1];
  const nextChapter = next ? CHAPTERS.find((chapter) => chapter.id === next.chapter) : null;

  return (
    <DeckContext.Provider value={api}>
      <div
        ref={rootRef}
        className={`deck${enabled ? " is-ready" : ""} deck-tone-${slide.tone}`}
      >
        <SiteNav
          visible={enabled}
          activeChapter={chapterIndex}
          onSelect={goToChapter}
        />

        <div className="deck-track" style={{ "--deck-i": index } as CSSProperties}>
          {slides.map((entry, i) => (
            <section
              key={entry.key}
              className={`deck-slide deck-slide-${entry.tone}${i === index ? " is-active" : ""}${i < index ? " is-past" : ""}`}
              style={{ "--slide": i } as CSSProperties}
              data-deck-slide
              inert={i !== index}
              aria-roledescription="slide"
              aria-label={`${CHAPTERS.find((c) => c.id === entry.chapter)?.label}`}
            >
              <SlideIndexContext.Provider value={i}>{entry.node}</SlideIndexContext.Provider>
            </section>
          ))}
        </div>

        <nav className="deck-rail" aria-label="Chapters">
          <ol>
            {CHAPTERS.map((chapter, i) => {
              const fill =
                i < chapterIndex ? 1 : i > chapterIndex ? 0 : (withinChapter + 1) / chapterSlides.length;
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    className={`deck-rail-item${i === chapterIndex ? " is-current" : ""}`}
                    aria-current={i === chapterIndex ? "step" : undefined}
                    onClick={() => goToChapter(chapter.id)}
                  >
                    <span className="deck-rail-label">{chapter.label}</span>
                    <span className="deck-rail-index">{chapter.index}</span>
                    <span className="deck-rail-tick" aria-hidden="true">
                      <span className="deck-rail-fill" style={{ "--fill": fill } as CSSProperties} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {next && nextChapter ? (
          <button type="button" className="deck-next" onClick={() => goTo(index + 1)}>
            <span className="deck-next-label">
              {next.chapter === slide.chapter ? "Keep going" : `${nextChapter.index} — ${nextChapter.label}`}
            </span>
            <span className="deck-next-arrow" aria-hidden="true">
              ↓
            </span>
          </button>
        ) : null}

        <p className="sr-only" aria-live="polite">
          {enabled ? `${CHAPTERS[chapterIndex].label}, chapter ${chapterIndex + 1} of ${CHAPTERS.length}` : ""}
        </p>
      </div>
    </DeckContext.Provider>
  );
}

/** True when the wheel/touch should scroll an inner panel instead of changing slide. */
function scrollsInside(target: EventTarget | null, delta: number) {
  let el = target instanceof Element ? target : null;
  while (el && !el.hasAttribute("data-deck-slide")) {
    if (el instanceof HTMLElement && el.scrollHeight > el.clientHeight + 1) {
      const overflow = getComputedStyle(el).overflowY;
      if (overflow === "auto" || overflow === "scroll") {
        if (delta > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
        if (delta < 0 && el.scrollTop > 0) return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

function subscribeHomePhase(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-home-phase"],
  });
  return () => watch.disconnect();
}

function isAboutPhase() {
  return document.documentElement.dataset.homePhase === "about";
}
