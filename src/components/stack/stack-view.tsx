"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  BUILD_FLOW,
  STACK_CATEGORIES,
  STACK_ITEMS,
  type StackCategoryId,
} from "@/content/stack";
import { useSlideActive } from "@/components/deck/deck-context";
import "./stack.css";

const COLUMNS = 7;

/**
 * Stack — the tools as a custom mechanical keyboard. Keys are colour-coded by
 * category; pressing one lights what it works with. Typing a letter on your own
 * keyboard presses the matching key.
 */
export function StackSlide() {
  const active = useSlideActive();
  const [activeId, setActiveId] = useState<string>(STACK_ITEMS[1]?.id ?? STACK_ITEMS[0].id);
  const [hoverCat, setHoverCat] = useState<StackCategoryId | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const [wave, setWave] = useState(0);
  const cycle = useRef<{ letter: string; i: number }>({ letter: "", i: 0 });

  const item = STACK_ITEMS.find((entry) => entry.id === activeId) ?? STACK_ITEMS[0];
  const related = useMemo(() => new Set(item.related), [item]);
  const category = STACK_CATEGORIES.find((c) => c.id === item.category);

  const press = (id: string) => {
    setActiveId(id);
    setPressed(id);
    window.setTimeout(() => setPressed((current) => (current === id ? null : current)), 160);
  };

  // Type a letter: press the tech that starts with it (repeat to cycle).
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select")) return;
      const letter = event.key.toLowerCase();
      if (!/^[a-z]$/.test(letter)) return;
      const matches = STACK_ITEMS.filter((entry) => entry.name.toLowerCase().startsWith(letter));
      if (!matches.length) return;
      const i = cycle.current.letter === letter ? (cycle.current.i + 1) % matches.length : 0;
      cycle.current = { letter, i };
      press(matches[i].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <div className="sk">
      <div className="sk-grain" aria-hidden="true" />

      <div className="sk-left">
        <p className="sk-kicker" data-reveal>
          <span className="sk-dot" aria-hidden="true" /> 04 / Stack — the tools behind the thinking
        </p>
        <h2 className="sk-title" data-reveal>
          <span>TOOLS OF</span>
          <span>
            THE <span className="sk-outline">TRADE</span>
            <span className="sk-period" aria-hidden="true" />
          </span>
        </h2>

        <div key={item.id} className="sk-panel" data-reveal aria-live="polite">
          <p className="sk-panel-cat" style={{ "--cat": `var(--sk-${item.category})` } as CSSProperties}>
            <span aria-hidden="true" /> {category?.label}
          </p>
          <h3 className="sk-panel-name">{item.name}</h3>
          <p className="sk-panel-blurb">{item.blurb}</p>
          <p className="sk-panel-label">Pairs with</p>
          <ul className="sk-panel-related">
            {item.related.map((id) => {
              const entry = STACK_ITEMS.find((candidate) => candidate.id === id);
              return entry ? (
                <li key={id}>
                  <button type="button" onClick={() => press(id)}>
                    {entry.name}
                  </button>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      </div>

      <div className="sk-right" data-reveal>
        <ul className="sk-legend" aria-label="Categories">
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

        <div className="sk-board">
          <div className="sk-board-top" aria-hidden="true">
            <span className="sk-led" />
            <span>SP-28 · custom build</span>
            <span className="sk-board-hint">type a letter ⌨</span>
          </div>
          <div className="sk-keys" role="group" aria-label="Technologies" style={{ "--cols": COLUMNS } as CSSProperties}>
            {STACK_ITEMS.map((entry, i) => {
              const isActive = entry.id === item.id;
              const isRelated = related.has(entry.id);
              const dim =
                (hoverCat && entry.category !== hoverCat) || (!hoverCat && !isActive && !isRelated);
              return (
                <button
                  key={`${entry.id}-${wave}`}
                  type="button"
                  className={`sk-key sk-key-${entry.category}${isActive ? " is-active" : ""}${isRelated ? " is-related" : ""}${dim ? " is-dim" : ""}${pressed === entry.id ? " is-pressed" : ""}${wave ? " is-wave" : ""}`}
                  style={{ "--d": `${(i % COLUMNS) * 40 + Math.floor(i / COLUMNS) * 60}ms` } as CSSProperties}
                  aria-pressed={isActive}
                  onClick={() => press(entry.id)}
                >
                  <span className="sk-key-cap">
                    <span className="sk-key-letter" aria-hidden="true">
                      {entry.name[0]}
                    </span>
                    <span className="sk-key-name">{entry.name}</span>
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              className="sk-key sk-key-space"
              onClick={() => setWave((value) => value + 1)}
            >
              <span className="sk-key-cap">
                <span className="sk-key-name">SHIP IT ↵</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Stack, screen two: how the pieces connect, from interface to product. */
export function StackBuildSlide() {
  const [focus, setFocus] = useState(0);

  return (
    <div className="sk sk-build">
      <div className="sk-grain" aria-hidden="true" />
      <div className="sk-build-head">
        <p className="sk-kicker" data-reveal>
          <span className="sk-dot" aria-hidden="true" /> 04 / Stack — how I build
        </p>
        <h2 className="sk-title sk-title-wide" data-reveal>
          <span>SYSTEMS, NOT</span>
          <span>
            <span className="sk-outline">TOOL LISTS</span>
            <span className="sk-period" aria-hidden="true" />
          </span>
        </h2>
      </div>

      <ol className="sk-flow" data-reveal>
        {BUILD_FLOW.map((step, index) => (
          <li key={step.id} className={index <= focus ? "is-lit" : undefined}>
            <button
              type="button"
              onPointerEnter={() => setFocus(index)}
              onFocus={() => setFocus(index)}
              onClick={() => setFocus(index)}
              aria-pressed={index === focus}
            >
              <span className="sk-flow-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="sk-flow-label">{step.label}</span>
              <span className="sk-flow-detail">{step.detail}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
