import type { CSSProperties } from "react";
import type { JourneyMotif } from "@/content/journey";

const ink = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.35,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function ChapterMark({ motif }: { motif: JourneyMotif }) {
  if (motif === "lab") return <LabMark />;
  if (motif === "study") return <StudyMark />;
  if (motif === "studio") return <StudioMark />;
  return <CareMark />;
}

function LabMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <path d="M30 16h12M33 16v14L21 52a4 4 0 0 0 3.6 6h22.8a4 4 0 0 0 3.6-6L39 30V16" {...ink} />
      <path d="M25.5 46h21l3.6 6.6a2.4 2.4 0 0 1-2.1 3.4H24a2.4 2.4 0 0 1-2.1-3.4Z" fill="#e2b15a" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="31" cy="50.5" r="1.4" fill="#f7f3ea" stroke="none" />
      <circle cx="38" cy="52.5" r="1" fill="#f7f3ea" stroke="none" />
      <path d="M52 14c4 3 4 7 0 10s-4 7 0 10M58 14c-4 3-4 7 0 10s4 7 0 10" {...ink} strokeWidth="1.1" />
      <path d="M52.6 19h4.8M52.6 29h4.8" {...ink} strokeWidth="1" />
    </svg>
  );
}

function StudyMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <path d="M22 18h26a3 3 0 0 1 3 3v30a3 3 0 0 1-3 3H26" {...ink} />
      <path d="M26 18v36" {...ink} />
      <path d="M32 28h14M32 34h14M32 40h9" {...ink} />
      <path d="M18 30c2 1 3 4 2 6" {...ink} />
      <path d="M16 26h6M19 23v6" {...ink} />
      <path d="M48 46l10-3-1.5 8.5Z" fill="#e2b15a" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function StudioMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <rect x="14" y="20" width="40" height="30" rx="3" {...ink} />
      <path d="M14 28h40" {...ink} />
      <circle cx="19" cy="24" r="1" fill="currentColor" stroke="none" />
      <circle cx="23.5" cy="24" r="1" fill="currentColor" stroke="none" />
      <rect x="20" y="34" width="12" height="10" rx="1.5" fill="#e2b15a" stroke="currentColor" strokeWidth="1.2" />
      <path d="M36 36h12M36 40h12M36 44h8" {...ink} />
      <path
        d="M54 14.5 55.4 18l3.6 1.2-3.6 1.2L54 23.4 52.6 20.4 49 19.2l3.6-1.2Z"
        fill="#e2b15a"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CareMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <rect x="16" y="26" width="28" height="22" rx="4" {...ink} />
      <rect x="28" y="18" width="28" height="22" rx="4" fill="#f7f3ea" stroke="currentColor" strokeWidth="1.35" />
      <path d="M34 29h8M38 25v8" {...ink} />
      <path d="M18 56c6-8 10-8 14 0s8 8 14 0 8-8 12 0" {...ink} />
      <circle cx="54" cy="16" r="2.2" fill="#8fa892" stroke="none" />
    </svg>
  );
}

export function Sprig({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 88" aria-hidden="true">
      <path d="M32 84C30 62 34 40 32 16" {...ink} />
      <path d="M32 58c-12-2-18-12-16-20 8 2 14 10 16 20Z" fill="#e7efe4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M32 46c12-4 20-12 18-20-8 2-14 10-18 20Z" fill="#f3e2c4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M32 30c-10-6-12-16-8-20 6 4 8 12 8 20Z" fill="#e2b15a" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="32" cy="14" r="2.2" fill="#e2b15a" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function Meadow() {
  return (
    <svg className="journey-meadow" viewBox="0 0 180 48" aria-hidden="true">
      <path d="M6 36h168" {...ink} strokeWidth="1.1" />
      <path d="M24 36c1-12 8-16 11-4 2 8 8 10 11 0" {...ink} />
      <path d="M48 36c2-16 12-18 14 0" {...ink} />
      <path d="M118 36c2-14 10-16 12 0 1 8 7 10 10-2" {...ink} />
      <path d="M146 36c1-9 6-10 8 0" {...ink} />
      <circle cx="86" cy="36" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="96" cy="36" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="106" cy="36" r="1.35" fill="currentColor" stroke="none" />
    </svg>
  );
}

const PETALS = [0, 60, 120, 180, 240, 300];

/** A flower that sits closed as a bud until the bee visits, then blooms (CSS-driven). */
export function Flower({ tone }: { tone: string }) {
  return (
    <svg className="journey-flower-svg" viewBox="-50 -50 100 100" aria-hidden="true">
      <g className="journey-petals">
        {PETALS.map((angle, i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              className="journey-petal"
              style={{ "--i": i } as CSSProperties}
              d="M0 -10C-11 -16 -14 -34 0 -45 14 -34 11 -16 0 -10Z"
              fill={tone}
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </g>
      <circle className="journey-flower-core" r="15" fill="#f7f3ea" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

const CELLS: Array<[number, number]> = [
  [0, -26],
  [-22.5, -13],
  [22.5, -13],
  [0, 0],
  [-22.5, 13],
  [22.5, 13],
  [0, 26],
];

/** The hive at the end of the flight. Cells fill with honey in sequence once the bee arrives. */
export function Hive() {
  return (
    <svg className="journey-hive-svg" viewBox="-60 -60 120 120" aria-hidden="true">
      {CELLS.map(([x, y], i) => (
        <path
          key={`${x}-${y}`}
          className="journey-hive-cell"
          style={{ "--i": i } as CSSProperties}
          transform={`translate(${x} ${y})`}
          d="M0 -14.5 12.6 -7.25 12.6 7.25 0 14.5 -12.6 7.25 -12.6 -7.25Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/** Honey jar for the HUD; `level` is 0..1. */
export function HoneyJar({ level }: { level: number }) {
  const top = 40 - 26 * Math.min(1, Math.max(0, level));
  return (
    <svg className="journey-jar" viewBox="0 0 32 44" aria-hidden="true">
      <defs>
        <clipPath id="journey-jar-body">
          <path d="M7 14h18c2 0 3 1 3 3v20c0 3-2 5-5 5H9c-3 0-5-2-5-5V17c0-2 1-3 3-3Z" />
        </clipPath>
      </defs>
      <rect
        className="journey-jar-honey"
        x="0"
        y={top}
        width="32"
        height="44"
        clipPath="url(#journey-jar-body)"
        fill="#e2b15a"
      />
      <path d="M7 14h18c2 0 3 1 3 3v20c0 3-2 5-5 5H9c-3 0-5-2-5-5V17c0-2 1-3 3-3Z" {...ink} />
      <rect x="6" y="6" width="20" height="7" rx="2" fill="#b1843e" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10 22h6" {...ink} strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

/** Stem and leaves that hold a flower up from below. */
export function Sprout({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 70" aria-hidden="true">
      <path d="M20 0C20 22 17 44 21 70" {...ink} />
      <path d="M20 26c-9-1-15-8-14-15 7 1 13 7 14 15Z" fill="#e7efe4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M20 42c9-2 14-9 13-16-7 1-12 8-13 16Z" fill="#d9e6d6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
