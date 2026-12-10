"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { JOURNEY_CHAPTERS, type JourneyChapter } from "@/content/journey";
import { useDeck, useSlideActive, useSlideControl } from "@/components/deck/deck-context";
import "./journey.css";

/** Where the spark sits on screen, as a fraction of the slide height. */
const READ_LINE = 0.56;
/**
 * The line moves in fixed steps, one per scroll gesture however hard it is:
 * intro → each stop → "And counting". Each move takes the same time.
 */
const STEP_MS = 1150;
const STOPS = JOURNEY_CHAPTERS.length;
/** Steps: 0 = intro, 1…STOPS = the stops, STOPS + 1 = the outro. */
const LAST_STEP = STOPS + 1;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Only ever called from input handlers, never while rendering. */
const clock = () => performance.now();

type Geometry = {
  max: number;
  read: number;
  lineTop: number;
  lineHeight: number;
  /** Track y of each stop's node. */
  nodes: number[];
};

/** Stand-in art for a stop whose photo isn't in public/journey yet. */
function PhotoPlaceholder({ chapter }: { chapter: JourneyChapter }) {
  return (
    <span className="jl-ph" aria-hidden="true">
      <span className="jl-ph-word">{chapter.word}</span>
      <span className="jl-ph-title">{chapter.title}</span>
    </span>
  );
}

function PhotoFrame({
  chapter,
  src,
  sizes,
}: {
  chapter: JourneyChapter;
  src: string | null;
  sizes: string;
}) {
  return src ? (
    <Image
      src={src}
      alt={chapter.photo.alt}
      fill
      sizes={sizes}
      className="jl-photo-img"
      // Framed on the person: crop in around the focus point.
      style={{
        objectPosition: `${chapter.photo.focus[0]}% ${chapter.photo.focus[1]}%`,
        transformOrigin: `${chapter.photo.focus[0]}% ${chapter.photo.focus[1]}%`,
        transform: `scale(${chapter.photo.zoom})`,
      }}
    />
  ) : (
    <PhotoPlaceholder chapter={chapter} />
  );
}

/**
 * Journey, one vertical line. Scrolling draws it downward; a spark leads the
 * ink, and as it reaches each stop the chapter wipes in and its photo pops open
 * beside it. 
 */
export function JourneyView({ photos = {} }: { photos?: Record<string, string | null> }) {
  const deck = useDeck();
  const active = useSlideActive();
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLSpanElement>(null);
  const endRef = useRef<HTMLSpanElement>(null);
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const geo = useRef<Geometry>({ max: 0, read: 0, lineTop: 0, lineHeight: 0, nodes: [] });
  const shown = useRef(0);
  /** The step we're on, and the move animating toward it. */
  const step = useRef(0);
  const move = useRef({ from: 0, t0: 0 });
  /** The gesture that made the last move (a gesture only moves once). */
  const usedGesture = useRef(-1);
  const busyUntil = useRef(0);
  const reachedRef = useRef(-1);
  const [reached, setReached] = useState(-1);
  /** At the very start of the line (nothing ridden yet), and at the end. */
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const edgesRef = useRef({ start: true, end: false });

  /** Track position for a step. */
  const positionOf = (index: number) => {
    const { nodes, read, max } = geo.current;
    if (index <= 0) return 0;
    if (index >= LAST_STEP) return max;
    return Math.min(max, Math.max(0, nodes[index - 1] - read));
  };

  /** Animate to a step over a fixed time. */
  const goStep = (index: number) => {
    const next = Math.max(0, Math.min(LAST_STEP, index));
    move.current = { from: shown.current, t0: clock() };
    step.current = next;
    busyUntil.current = clock() + STEP_MS * 0.85;
  };

  /** Ride straight to a stop (from the ticket or the start button). */
  const rideTo = (i: number) => goStep(i + 1);

  useSlideControl({
    wheel: (delta, gestureStart) => {
      const now = clock();
      // One move per gesture, and none while a move is still playing.
      if (gestureStart === usedGesture.current || now < busyUntil.current) return true;
      const next = step.current + Math.sign(delta);
      if (next < 0 || next > LAST_STEP) return false;
      usedGesture.current = gestureStart;
      goStep(next);
      return true;
    },
    // Arrow keys hop from stop to stop, the same way.
    step: (direction) => {
      if (clock() < busyUntil.current) return true;
      const next = step.current + direction;
      if (next < 0 || next > LAST_STEP) return false;
      goStep(next);
      return true;
    },
    enter: (from) => {
      step.current = from === "above" ? 0 : LAST_STEP;
      shown.current = positionOf(step.current);
      move.current = { from: shown.current, t0: 0 };
      usedGesture.current = -1;
      busyUntil.current = 0;
    },
  });

  // Measure the track: scroll range, the line's extent and each node's y.
  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const measure = () => {
      const top = track.getBoundingClientRect().top;
      const centerOf = (el: Element | null) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.top - top + r.height / 2;
      };
      const lineTop = centerOf(startRef.current);
      const lineBottom = centerOf(endRef.current);
      const read = root.clientHeight * READ_LINE;
      const nodes = nodeRefs.current.map((node) => centerOf(node));
      geo.current = {
        max: Math.max(0, track.scrollHeight - root.clientHeight),
        read,
        lineTop,
        lineHeight: lineBottom - lineTop,
        nodes,
      };
      if (lineRef.current) {
        lineRef.current.style.top = `${lineTop}px`;
        lineRef.current.style.height = `${lineBottom - lineTop}px`;
      }
      wordRefs.current.forEach((word, i) => {
        word?.style.setProperty("--at", String(nodes[i] - read));
      });
      // Keep the current step in place after a resize.
      shown.current = positionOf(step.current);
      move.current = { from: shown.current, t0: 0 };
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  // Draw loop: ease toward the goal, move the track, grow the ink.
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const paint = (now: number) => {
      // Fixed-time move between steps, the same however hard the scroll was.
      const target = positionOf(step.current);
      const t = Math.min(1, Math.max(0, (now - move.current.t0) / STEP_MS));
      shown.current = move.current.from + (target - move.current.from) * easeInOut(t);
      const y = shown.current;
      const { read, lineTop, lineHeight, nodes } = geo.current;

      rootRef.current?.style.setProperty("--sy", y.toFixed(1));
      if (trackRef.current) trackRef.current.style.transform = `translate3d(0, ${-y}px, 0)`;

      const ink = Math.min(lineHeight, Math.max(0, y + read - lineTop));
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${lineHeight ? ink / lineHeight : 0})`;
      if (sparkRef.current) {
        sparkRef.current.style.transform = `translate3d(-50%, ${lineTop + ink}px, 0)`;
        sparkRef.current.style.opacity = ink < lineHeight ? "1" : "0";
      }

      let count = -1;
      nodes.forEach((node, i) => {
        if (node <= y + read + 2) count = i;
      });
      if (count !== reachedRef.current) {
        reachedRef.current = count;
        setReached(count);
      }
      const start = y < 4;
      const end = y >= geo.current.max - 4;
      if (start !== edgesRef.current.start || end !== edgesRef.current.end) {
        edgesRef.current = { start, end };
        setAtStart(start);
        setAtEnd(end);
      }
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [active]);


  return (
    <div ref={rootRef} className={`jl${atStart ? " is-start" : ""}${atEnd ? " is-end" : ""}`}>
      <div className="jl-grain" aria-hidden="true" />

      <div ref={trackRef} className="jl-track">
        <section className="jl-intro">
          <h2 className="jl-title" data-reveal>
            <span>THE ROUTE</span>
            <span>
              <span className="jl-outline">SO FAR</span>
              <span className="jl-period" aria-hidden="true" />
            </span>
          </h2>
          <p className="jl-sub" data-reveal>
            One line, from a lecture hall to production code. Hop on, the spark is your train.
          </p>

          <button type="button" className="jl-depart" data-reveal onClick={() => rideTo(0)}>
            <span className="jl-mouse" aria-hidden="true">
              <span />
            </span>
            <span>
              <strong>Scroll to start the ride</strong>
              <small>or tap a stop on the ticket</small>
            </span>
          </button>

          {/* A ticket with the whole route on it, so you know what's ahead. */}
          <aside className="jl-ticket" data-reveal aria-label="The route">
            <p className="jl-ticket-head">
              <span>Line 02 · Single journey</span>
              <span>Admit one</span>
            </p>
            <ol className="jl-route">
              {JOURNEY_CHAPTERS.map((chapter, i) => (
                <li key={chapter.id} className={i <= reached ? "is-on" : undefined}>
                  <button type="button" onClick={() => rideTo(i)}>
                    <span className="jl-route-dot" aria-hidden="true" />
                    <b>{chapter.title}</b>
                    <small>{chapter.role}</small>
                  </button>
                </li>
              ))}
            </ol>
            <p className="jl-ticket-foot">
              <span>From: lecture hall</span>
              <span>To: production</span>
            </p>
          </aside>

          <span ref={startRef} className="jl-start" aria-hidden="true">
            <span>Start</span>
          </span>
        </section>

        <div ref={lineRef} className="jl-line" aria-hidden="true">
          <div ref={fillRef} className="jl-fill" />
        </div>
        <div ref={sparkRef} className="jl-spark" aria-hidden="true">
          <span />
          <em className="jl-spark-hint">{atStart ? "scroll ↓ to depart" : "keep scrolling ↓"}</em>
        </div>

        <ol className="jl-stops">
          {JOURNEY_CHAPTERS.map((chapter, i) => (
            <li
              key={chapter.id}
              className={`jl-stop${i % 2 ? " is-flip" : ""}${i <= reached ? " is-on" : ""}`}
            >
              <span
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className="jl-word"
                aria-hidden="true"
              >
                {chapter.word}
              </span>

              <div className="jl-side jl-side-a">
                <span className="jl-no" aria-hidden="true">
                  {chapter.index}
                </span>
                <figure className="jl-photo">
                  <span className="jl-photo-frame">
                    <PhotoFrame
                      chapter={chapter}
                      src={photos[chapter.id] ?? null}
                      sizes="(max-width: 900px) 70vw, 24rem"
                    />
                  </span>
                  <span className="jl-photo-caption" aria-hidden="true">
                    <span>{chapter.title}</span>
                    <span>{chapter.role}</span>
                  </span>
                </figure>
              </div>

              <span
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                className="jl-node"
                aria-hidden="true"
              />

              <div className="jl-side jl-side-b">
                <p className="jl-station">Stop {chapter.index}</p>
                <h3 className="jl-name">{chapter.title}</h3>
                <p className="jl-role">
                  {chapter.role}
                  <span>{chapter.timeline}</span>
                </p>
                {chapter.points.length ? (
                  <>
                    <p className="jl-learned">What I learned</p>
                    <ul className="jl-points">
                      {chapter.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <ul className="jl-chips" aria-label="Picked up here">
                  {chapter.technologies.map((tech, t) => (
                    <li key={tech} style={{ "--d": `${0.3 + t * 0.06}s` } as CSSProperties}>
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        <section className="jl-outro">
          <span ref={endRef} className="jl-end" aria-hidden="true" />
          <p className="jl-outro-kicker">The line keeps going</p>
          <p className="jl-outro-title">
            AND <span className="jl-outline">COUNTING</span>
            <span className="jl-period" aria-hidden="true" />
          </p>
          <button type="button" className="jl-next" onClick={() => deck.goToChapter("projects")}>
            See what I&apos;ve built <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>
    </div>
  );
}
