import { useId } from "react";
import "./honey-bee.css";

/**
 * A round, friendly honeybee seen from the side, facing right.
 * Wings flap and eyes blink from CSS (honey-bee.css); the parent sizes and tilts it.
 */
export function HoneyBee({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const body = `bee-body-${id}`;
  const wing = `bee-wing-${id}`;
  const clip = `bee-clip-${id}`;

  return (
    <svg
      className={`honey-bee ${className}`.trim()}
      viewBox="0 0 120 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={body} cx="42%" cy="32%" r="78%">
          <stop offset="0" stopColor="#ffe597" />
          <stop offset="0.55" stopColor="#f7c443" />
          <stop offset="1" stopColor="#df9f26" />
        </radialGradient>
        <linearGradient id={wing} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="1" stopColor="#d7ecf7" stopOpacity="0.72" />
        </linearGradient>
        <clipPath id={clip}>
          <ellipse cx="56" cy="60" rx="33" ry="27" />
        </clipPath>
      </defs>

      {/* back wing */}
      <g className="bee-wing bee-wing-back">
        <path
          d="M52 40C40 12 16 12 21 32c3 13 19 15 31 8Z"
          fill={`url(#${wing})`}
          stroke="#2c2822"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>

      {/* legs */}
      <g fill="none" stroke="#2c2822" strokeWidth="2.4" strokeLinecap="round">
        <path d="M46 84q-3 7-8 8" />
        <path d="M58 86.5q-1 7-5 9" />
        <path d="M70 84.5q1.5 6.5-2 9.5" />
      </g>

      {/* stinger */}
      <path d="M25 61.5 11 65.5l14 4Z" fill="#2c2822" strokeLinejoin="round" />

      {/* body */}
      <ellipse cx="56" cy="60" rx="33" ry="27" fill={`url(#${body})`} />
      <g clipPath={`url(#${clip})`}>
        <path d="M34 28c-7 20-7 44 0 64" fill="none" stroke="#2c2822" strokeWidth="8.5" />
        <path d="M48 28c-6 20-6 44 0 64" fill="none" stroke="#2c2822" strokeWidth="8.5" />
        <ellipse cx="62" cy="80" rx="24" ry="8" fill="#fff4c9" opacity="0.45" />
      </g>
      <ellipse cx="56" cy="60" rx="33" ry="27" fill="none" stroke="#2c2822" strokeWidth="2.4" />
      <ellipse
        cx="64"
        cy="43.5"
        rx="10.5"
        ry="4.2"
        fill="#ffffff"
        opacity="0.6"
        transform="rotate(-12 64 43.5)"
      />

      {/* face */}
      <g className="bee-eyes">
        <ellipse cx="70.5" cy="56" rx="4.1" ry="5.3" fill="#2c2822" />
        <circle cx="71.9" cy="53.8" r="1.6" fill="#fff" />
        <ellipse cx="82.5" cy="55.2" rx="3.7" ry="4.9" fill="#2c2822" />
        <circle cx="83.7" cy="53.1" r="1.4" fill="#fff" />
      </g>
      <ellipse cx="66" cy="65.5" rx="4.2" ry="2.5" fill="#f08f7f" opacity="0.7" />
      <ellipse cx="87" cy="64.5" rx="3.4" ry="2.2" fill="#f08f7f" opacity="0.7" />
      <path d="M73.5 64.5q3.6 4 7.2 0" fill="none" stroke="#2c2822" strokeWidth="2" strokeLinecap="round" />

      {/* antennae */}
      <g className="bee-antennae" fill="none" stroke="#2c2822" strokeWidth="2" strokeLinecap="round">
        <path d="M70 35c0-10 4-16 10-18.5" />
        <path d="M78 37c4-9 10-13 17-13" />
      </g>
      <circle cx="80.5" cy="16.5" r="3.4" fill="#2c2822" />
      <circle cx="95.5" cy="24" r="3.4" fill="#2c2822" />

      {/* front wing */}
      <g className="bee-wing bee-wing-front">
        <path
          d="M58 39c-3-29 25-35 25-15 0 11-12 17-25 15Z"
          fill={`url(#${wing})`}
          stroke="#2c2822"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M62 34c4-8 10-12 15-12" fill="none" stroke="#2c2822" strokeWidth="1" opacity="0.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
