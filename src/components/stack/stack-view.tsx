"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  STACK_CATEGORIES,
  STACK_ITEMS,
  type StackCategoryId,
} from "@/content/stack";
import { useSlideActive } from "@/components/deck/deck-context";
import "./stack.css";

/** Two cards across the band, so the ring has ITEMS / 2 segments. */
const ACROSS = 2;
const SEGMENTS = Math.ceil(STACK_ITEMS.length / ACROSS);
const STEP = 360 / SEGMENTS;
/** Degrees of spin per wheel pixel while the cursor is on the ring. */
const WHEEL_GAIN = 0.45;
/** The ring never stops: degrees per second, and the gentler pace under a hovered card. */
const IDLE_SPEED = 22;
const HOVER_SPEED = 11;
/** How long the cursor must rest on a card before it counts as a hover (ms). */
const HOVER_IN_MS = 70;
const HOVER_OUT_MS = 160;

const wrap = (deg: number) => ((deg % 360) + 360) % 360;

/**
 * Stack, the tools on a ring, always turning. Scrolling over the ring spins it (scrolling
 * anywhere else moves on through the deck). Hover pulls a card out of the band;
 * click pins it. Typing a letter spins that tech to the front.
 */
export function StackSlide() {
  const active = useSlideActive();
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  /** Nothing is pinned until someone clicks a card. */
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [hoverCat, setHoverCat] = useState<StackCategoryId | null>(null);

  /** Where the ring is heading, and where it is drawn (degrees). */
  const target = useRef(0);
  const shown = useRef(0);
  const dragging = useRef(false);
  /** While the ring is being spun, cards sliding under the cursor don't count as hovers. */
  const spinningUntil = useRef(0);
  const cycle = useRef<{ letter: string; i: number }>({ letter: "", i: 0 });
  const hoverRef = useRef<string | null>(null);
  const hoverTimer = useRef(0);

  /** Hover with a little hysteresis, so a card sliding under the cursor doesn't flicker. */
  const queueHover = (id: string | null) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(
      () => {
        hoverRef.current = id;
        setHoverId(id);
      },
      id ? HOVER_IN_MS : HOVER_OUT_MS,
    );
  };

  const shownId = hoverId ?? activeId;
  const item = STACK_ITEMS.find((entry) => entry.id === shownId) ?? null;
  const pinned = STACK_ITEMS.find((entry) => entry.id === activeId) ?? null;
  const related = useMemo(() => new Set(pinned?.related ?? []), [pinned]);
  const category = item
    ? STACK_CATEGORIES.find((c) => c.id === item.category)
    : null;

  /** Spin the ring so card `index` faces the viewer, the short way round. */
  const bringToFront = (index: number) => {
    const front = Math.floor(index / ACROSS) * STEP;
    let delta = wrap(front - target.current);
    if (delta > 180) delta -= 360;
    target.current += delta;
  };

  const pin = (id: string) => {
    setActiveId(id);
    const index = STACK_ITEMS.findIndex((entry) => entry.id === id);
    if (index >= 0) bringToFront(index);
  };

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Size the ring to its stage: radius, and cards that tile the band.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      // --fit shrinks things a touch on laptop-sized screens (see globals.css).
      const fit =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fit")) || 1;
      const radius = Math.min(stage.clientHeight * 0.36, stage.clientWidth * 0.34) * fit;
      const cardH = 2 * radius * Math.sin(Math.PI / SEGMENTS) * 0.97;
      stage.style.setProperty("--R", `${radius}px`);
      stage.style.setProperty("--ch", `${cardH}px`);
      stage.style.setProperty("--cw", `${cardH * 1.3}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Keep the ring turning, ease toward the target, and shade cards facing away.
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let drawn = Number.POSITIVE_INFINITY;
    const facingAway = new Array<boolean>(STACK_ITEMS.length).fill(false);
    let last = performance.now();
    let speed = IDLE_SPEED;
    const paint = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      // Always turning; it eases to a gentler pace while a card is hovered.
      const want = hoverRef.current ? HOVER_SPEED : IDLE_SPEED;
      speed += (want - speed) * Math.min(1, dt * 6);
      if (!dragging.current) target.current += speed * dt;
      shown.current += (target.current - shown.current) * Math.min(1, dt * 10);
      const rotation = shown.current;
      if (Math.abs(rotation - drawn) > 0.01) {
        drawn = rotation;
        if (ringRef.current)
          ringRef.current.style.transform = `rotateX(${-rotation}deg)`;
        slotRefs.current.forEach((slot, i) => {
          if (!slot) return;
          const facing = Math.cos(
            ((Math.floor(i / ACROSS) * STEP - rotation) * Math.PI) / 180,
          );
          slot.style.setProperty("--lit", facing.toFixed(2));
          const away = facing <= 0.35;
          if (away !== facingAway[i]) {
            facingAway[i] = away;
            slot.style.pointerEvents = away ? "none" : "auto";
          }
        });
      }
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  // Scrolling over the ring spins it, and only it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? window.innerHeight
            : 1;
      const delta =
        (Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX) * unit;
      target.current += delta * WHEEL_GAIN;
      spinningUntil.current = performance.now() + 350;
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  // Drag the ring up/down to spin it by hand; it keeps a little momentum.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let lastY = 0;
    let moved = 0;
    const onDown = (event: PointerEvent) => {
      dragging.current = true;
      lastY = event.clientY;
      moved = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dy = event.clientY - lastY;
      lastY = event.clientY;
      moved += Math.abs(dy);
      if (moved < 4) return;
      target.current -= dy * 0.5;
      spinningUntil.current = performance.now() + 350;
    };
    const onUp = () => {
      dragging.current = false;
    };
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // Type a letter: spin the tech that starts with it to the front (repeat to cycle).
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select")
      )
        return;
      const letter = event.key.toLowerCase();
      if (!/^[a-z]$/.test(letter)) return;
      const matches = STACK_ITEMS.filter((entry) =>
        entry.name.toLowerCase().startsWith(letter),
      );
      if (!matches.length) return;
      const i =
        cycle.current.letter === letter
          ? (cycle.current.i + 1) % matches.length
          : 0;
      cycle.current = { letter, i };
      pin(matches[i].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <div className="sk">
      <div className="sk-grain" aria-hidden="true" />

      <div className="sk-left">
        <h2 className="sk-title" data-reveal>
          <span>TOOLS OF</span>
          <span>
            THE <span className="sk-outline">TRADE</span>
            <span className="sk-period" aria-hidden="true" />
          </span>
        </h2>

        {item ? (
          <div
            key={item.id}
            className="sk-panel"
            data-reveal
            aria-live="polite"
          >
            <p
              className="sk-panel-cat"
              style={{ "--cat": `var(--sk-${item.category})` } as CSSProperties}
            >
              <span aria-hidden="true" /> {category?.label}
              {hoverId && hoverId !== activeId ? <em> · preview</em> : null}
            </p>
            <h3 className="sk-panel-name">{item.name}</h3>
            <p className="sk-panel-blurb">{item.blurb}</p>
            <p className="sk-panel-label">Pairs with</p>
            <ul className="sk-panel-related">
              {item.related.map((id) => {
                const entry = STACK_ITEMS.find(
                  (candidate) => candidate.id === id,
                );
                return entry ? (
                  <li key={id}>
                    <button type="button" onClick={() => pin(id)}>
                      {entry.name}
                    </button>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        ) : (
          <div className="sk-panel sk-panel-empty" data-reveal>
            <p className="sk-panel-label">
              {STACK_ITEMS.length} tools · {STACK_CATEGORIES.length} categories
            </p>
            <p className="sk-panel-blurb">
              Hover a card on the ring to see where I use it, click one to pin
              it.
            </p>
          </div>
        )}

        <ul className="sk-legend" aria-label="Categories" data-reveal>
          {STACK_CATEGORIES.map((cat) => (
            <li
              key={cat.id}
              onPointerEnter={() => setHoverCat(cat.id)}
              onPointerLeave={() => setHoverCat(null)}
              className={hoverCat === cat.id ? "is-hover" : undefined}
              style={{ "--cat": `var(--sk-${cat.id})` } as CSSProperties}
            >
              <span aria-hidden="true" /> {cat.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="sk-right" data-reveal>
        <div ref={stageRef} className="sk-stage" data-wheel-capture>
          <div className="sk-tilt">
            <div
              ref={ringRef}
              className="sk-ring"
              role="group"
              aria-label="Technologies"
            >
              {STACK_ITEMS.map((entry, i) => {
                const isActive = entry.id === activeId;
                const dim = hoverCat != null && entry.category !== hoverCat;
                return (
                  <div
                    key={entry.id}
                    ref={(el) => {
                      slotRefs.current[i] = el;
                    }}
                    className="sk-slot"
                    style={
                      {
                        "--a": `${Math.floor(i / ACROSS) * STEP}deg`,
                        "--col": (i % ACROSS) - (ACROSS - 1) / 2,
                      } as CSSProperties
                    }
                  >
                    <button
                      type="button"
                      className={`sk-card${isActive ? " is-active" : ""}${hoverId === entry.id ? " is-hover" : ""}${related.has(entry.id) ? " is-related" : ""}${dim ? " is-dim" : ""}`}
                      style={
                        {
                          "--cat": `var(--sk-${entry.category})`,
                        } as CSSProperties
                      }
                      aria-pressed={isActive}
                      onPointerEnter={() => {
                        if (performance.now() > spinningUntil.current)
                          queueHover(entry.id);
                      }}
                      onPointerLeave={() => {
                        if (hoverRef.current === entry.id || !hoverRef.current)
                          queueHover(null);
                      }}
                      onFocus={() => bringToFront(i)}
                      onClick={() => pin(entry.id)}
                    >
                      <span className="sk-card-face">
                        <span className="sk-card-top" aria-hidden="true">
                          <span>{String(i + 1).padStart(2, "0")}</span>
                          <span>{entry.category}</span>
                        </span>
                        <span className="sk-card-name">{entry.name}</span>
                        <span className="sk-card-shade" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="sk-hint" aria-hidden="true">
          scroll on the ring to spin · hover a card · click to pin · type a letter
        </p>
      </div>
    </div>
  );
}

export { StackBuildSlide } from "./stack-build";
