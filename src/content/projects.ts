export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  slug: string;
  number: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  description: string;
  problem: string;
  solution: string;
  architecture: string[];
  decisions: string[];
  challenges: string[];
  stack: string[];
  tone: "light" | "dark";
  accent: string;
  links: ProjectLink[];
};

export const PROJECTS: Project[] = [
  {
    slug: "forgeflow",
    number: "01",
    title: "ForgeFlow",
    category: "AI · Prototyping",
    year: "2026",
    summary:
      "An AI-powered platform for generating production-ready interactive UI prototypes from a prompt.",
    description:
      "ForgeFlow turns natural-language requirements into a structured UI spec, React/CSS output, and a live Sandpack preview — so ideas become interactive prototypes without starting from a blank canvas.",
    problem:
      "Moving from product intent to a working interface usually means hand-assembling layouts, components, and preview environments before the idea can be felt.",
    solution:
      "A prompt-to-prototype pipeline: structured UI generation, React codegen, live client-side preview, and project versioning — with optional OpenAI generation or deterministic mock layouts.",
    architecture: [
      "Next.js + React + Tailwind web app with Sandpack live preview",
      "Go Fiber API for generation, projects, and auth flows",
      "PostgreSQL as the system of record; optional Redis for health checks",
      "CI via GitHub Actions for web typecheck/lint/build and Go vet/tests",
    ],
    decisions: [
      "Keep preview client-side in Sandpack — no separate preview microservice.",
      "Support mock and OpenAI generation providers behind one interface.",
      "Store GitHub publish tokens in localStorage on-device rather than on the server.",
    ],
    challenges: [
      "Keeping generated React output coherent across layout types and prompt edits.",
      "Coordinating a monorepo of web, Go API, and database migrations.",
    ],
    stack: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Sandpack",
      "Go",
      "PostgreSQL",
      "Redis",
      "OpenAI",
    ],
    tone: "dark",
    accent: "#8fa892",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/shagun101pareek/ForgeFlow",
      },
    ],
  },
  {
    slug: "netskope",
    number: "02",
    title: "Netskope",
    category: "Platform · Inspection",
    year: "2026",
    summary:
      "A website network inspection and API discovery platform using isolated Chromium sessions to capture and inspect network activity.",
    description:
      "Netskope runs authenticated scans through a headless Chromium worker, correlates Chrome DevTools Protocol events, classifies requests, and surfaces waterfalls, analytics, and exports in a Next.js inspector.",
    problem:
      "Understanding what a site actually requests — APIs, timings, failures, redirects — is hard without a controlled, inspectable capture environment.",
    solution:
      "Queue-driven scans that launch isolated Chromium contexts, capture CDP network events with redacted headers and timings, then present request classes, analytics, comparisons, and CSV/JSON export.",
    architecture: [
      "Next.js inspector with auth, scan list, waterfall, and analytics charts",
      "Fastify API for auth, scan admission, analytics, and event streams",
      "BullMQ worker launching headless Chromium with per-scan browser contexts",
      "PostgreSQL + Prisma for users, scans, requests, responses, and timings",
      "Redis for worker liveness and rate limiting",
    ],
    decisions: [
      "Separate API and worker processes; worker liveness is a Redis heartbeat.",
      "Isolate scans with a new browser context — not a new browser per job.",
      "Never store response bodies; redact sensitive headers before insert.",
      "Reject non-public destinations before a scan row is written.",
    ],
    challenges: [
      "Correlating concurrent CDP events and redirect hops without inventing data.",
      "Keeping timing columns honest — unavailable marks stay null, measured zeros stay zero.",
      "Streaming scan status when EventSource cannot carry a bearer token.",
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Fastify",
      "Playwright",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "BullMQ",
      "Docker",
    ],
    tone: "light",
    accent: "#d9a8a2",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/shagun101pareek/Netskope",
      },
    ],
  },
  {
    slug: "motionplay",
    number: "03",
    title: "MotionPlay",
    category: "Realtime · Play",
    year: "2026",
    summary:
      "A real-time multiplayer table-tennis game controlled through a phone browser — nothing to install.",
    description:
      "MotionPlay turns a phone into a wireless controller for a table-tennis match running in a laptop browser. The laptop owns the table and simulation; the phone only sends a normalized racket position over Socket.IO.",
    problem:
      "Phone-as-controller games usually demand apps or brittle pairing. MotionPlay needed same-Wi-Fi play through ordinary browsers.",
    solution:
      "A Next.js lobby and Phaser table on the laptop, a mobile controller page on the phone, and an Express + Socket.IO room server that validates, rate-limits, and relays input.",
    architecture: [
      "apps/web — Next.js lobby, Phaser table, mobile controller",
      "apps/server — Express + Socket.IO room management",
      "packages/shared — event names, payload types, motion math",
      "In-memory room store with an interface ready for Redis later",
    ],
    decisions: [
      "React does not re-render on animation frames — Phaser reads an input store directly.",
      "Normalize phone motion/touch to −1…1 before the server relays it.",
      "QR pairing encodes a LAN-reachable origin so phones never hit the laptop's localhost.",
    ],
    challenges: [
      "Keeping gameplay smooth while socket input arrives from a separate device.",
      "Graceful reconnects when the laptop or phone briefly drops.",
    ],
    stack: [
      "Next.js",
      "React",
      "Phaser",
      "Express",
      "Socket.IO",
      "TypeScript",
    ],
    tone: "dark",
    accent: "#9a9a7c",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/shagun101pareek/MotionPlay",
      },
    ],
  },
  {
    slug: "store-rating-platform",
    number: "04",
    title: "Store Rating Platform",
    category: "Full-stack · Product",
    year: "2026",
    summary:
      "A full-stack store review application with role-based access for admins, customers, and store owners.",
    description:
      "Users browse stores, submit 1–5 star ratings, and manage accounts from a single login. Admins oversee users and stores; owners see average ratings and customer reviews.",
    problem:
      "Store discovery and feedback needed clear roles — admin, customer, and owner — without fragmenting into separate apps.",
    solution:
      "A React + TypeScript client with an Express API, Prisma, and PostgreSQL. JWT auth and role middleware guard admin, user, and owner routes under one REST surface.",
    architecture: [
      "React 19 + Vite + Tailwind client",
      "Express.js API with JWT + bcrypt authentication",
      "PostgreSQL via Prisma with users, stores, and ratings",
      "Deployed with Vercel (client) and Railway (API)",
    ],
    decisions: [
      "One login flow with role-based middleware instead of separate portals.",
      "Unique rating constraint per user–store pair so updates replace, not duplicate.",
      "Owners manage store profile and photo while reading aggregated feedback.",
    ],
    challenges: [
      "Keeping admin filters, owner dashboards, and user rating flows aligned on one schema.",
      "Coordinating client and API deployments across Vercel and Railway.",
    ],
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "Prisma",
      "PostgreSQL",
      "JWT",
    ],
    tone: "light",
    accent: "#b69a80",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/shagun101pareek/store-rating-platform",
      },
      {
        label: "Live demo",
        href: "https://store-rating-platform-mu.vercel.app",
      },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAllProjectSlugs(): string[] {
  return PROJECTS.map((project) => project.slug);
}
