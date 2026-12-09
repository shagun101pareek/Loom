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
  /** One creative line under the name in the project file: what it does, with some character. */
  tagline: string;
  description: string;
  problem: string;
  solution: string;
  architecture: string[];
  /** Optional: only shown when there is something real to say. */
  decisions: string[];
  challenges: string[];
  stack: string[];
  accent: string;
  links: ProjectLink[];
  /** A screenshot at public/projects/…; projects without one show drawn art. */
  image?: string;
  /** Still being finished, said only inside the case file. */
  comingSoon?: boolean;
};

export const PROJECTS: Project[] = [
  {
    slug: "blabberly",
    number: "01",
    title: "Blabberly",
    category: "Realtime · Chat",
    year: "2026",
    summary: "A real-time chat app: friends, chat rooms, file sharing and read receipts.",
    tagline: "Say it, and they see it. Chat that moves as fast as your thoughts.",
    description:
      "Blabberly is a messenger built around real people: find someone, send a friend request, and chat in real time, with files, seen receipts and who’s online.",
    problem:
      "Most chat demos stop at one shared room. A messenger people would actually use needs accounts, friends, presence and media, all live.",
    solution:
      "A Next.js client and an Express + Socket.IO server on MongoDB: JWT auth, friend requests and mutual friends, live chat rooms with seen receipts and online status, and file and profile-picture uploads to S3.",
    architecture: [
      "Next.js + React + Tailwind client with socket and user contexts",
      "Express API with JWT auth and request validation",
      "Socket.IO for live messages, seen receipts and online status",
      "MongoDB (Mongoose) for users, friendships, chat rooms and messages",
      "AWS S3 for file messages and profile pictures",
    ],
    decisions: [],
    challenges: [],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Socket.IO", "MongoDB", "AWS S3", "JWT"],
    accent: "#ff6a43",
    links: [
      { label: "Live", href: "https://blabberly-frontend.vercel.app" },
      { label: "GitHub", href: "https://github.com/shagun101pareek/blabberly-frontend" },
    ],
    image: "/projects/blabberly.jpg",
  },
  {
    slug: "airlearn",
    number: "02",
    title: "Airlearn Website",
    category: "Web · Migration",
    year: "2025",
    summary: "Airlearn’s website, moved from Framer to Next.js at Unacademy.",
    tagline: "Same website, brand new engine: out of a no-code box and into real code.",
    description:
      "Airlearn is Unacademy’s language-learning app. I moved its website off Framer and onto a Next.js codebase the team owns.",
    problem:
      "The site lived in Framer: a $720-a-year subscription, and every change went through a no-code editor.",
    solution:
      "Rebuilt the site in Next.js: the same pages, now in code the team can review, version and deploy like the rest of its products, with no subscription.",
    architecture: [
      "Next.js pages rebuilt from the Framer site",
      "Version-controlled and deployed like any other app",
    ],
    decisions: [],
    challenges: [],
    stack: ["Next.js", "React", "TypeScript"],
    accent: "#f0b44c",
    links: [{ label: "Live", href: "https://airlearn.com" }],
    image: "/projects/airlearn.jpg",
  },
  {
    slug: "store-rating-platform",
    number: "03",
    title: "Store Rating Platform",
    category: "Full-stack · Product",
    year: "2026",
    summary: "A store review app with separate roles for admins, customers and store owners.",
    tagline: "Every store gets a scorecard, and every opinion gets a seat at the table.",
    description:
      "Users browse stores, rate them 1–5 and manage their account from one login. Admins oversee users and stores; owners see their average rating and reviews.",
    problem:
      "Store discovery and feedback needed clear roles (admin, customer and owner) without splitting into separate apps.",
    solution:
      "A React + TypeScript client with an Express API, Prisma and PostgreSQL. JWT auth and role middleware guard admin, user and owner routes under one REST API.",
    architecture: [
      "React + Vite + Tailwind client",
      "Express API with JWT + bcrypt authentication",
      "PostgreSQL via Prisma: users, stores and ratings",
      "Client on Vercel, API on Railway",
    ],
    decisions: [
      "One login with role-based middleware instead of separate portals.",
      "One rating per user per store, so a new rating replaces the old one.",
    ],
    challenges: ["Keeping admin, owner and customer views consistent on one schema."],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Express", "Prisma", "PostgreSQL", "JWT"],
    accent: "#a3bba1",
    links: [
      { label: "Live", href: "https://store-rating-platform-mu.vercel.app" },
      { label: "GitHub", href: "https://github.com/shagun101pareek/store-rating-platform" },
    ],
    image: "/projects/store-rating-platform.jpg",
  },
  {
    slug: "netskope",
    number: "04",
    title: "Netskope",
    category: "Platform · Inspection",
    year: "2026",
    summary: "A website inspection platform that captures and analyses a page’s network traffic.",
    tagline: "Open any website and watch everything it quietly whispers to the network.",
    description:
      "Netskope scans public URLs in isolated Chromium environments, capturing 130+ network requests per scan with timings, redirects and request metadata.",
    problem:
      "Seeing what a site actually requests (APIs, timings, failures, redirects) is hard without a controlled, inspectable environment.",
    solution:
      "An asynchronous scanning pipeline: Fastify admits scans, Redis queues them, and Chromium workers capture 30+ attributes per request, with sensitive headers redacted.",
    architecture: [
      "Next.js inspector: scans, request waterfall and analytics",
      "Fastify API for auth, scan admission and results",
      "Redis-queued Chromium workers, 5 scans in parallel",
      "PostgreSQL for scans, requests and timings",
    ],
    decisions: [
      "A fresh browser context per scan, not a fresh browser.",
      "Never store response bodies; redact sensitive headers first.",
    ],
    challenges: ["Correlating concurrent network events and redirect chains accurately."],
    stack: ["Next.js", "TypeScript", "Fastify", "Node.js", "Redis", "Chromium", "PostgreSQL"],
    accent: "#d9a39b",
    links: [{ label: "GitHub", href: "https://github.com/shagun101pareek/Netskope" }],
    comingSoon: true,
  },
  {
    slug: "forgeflow",
    number: "05",
    title: "ForgeFlow",
    category: "AI · Prototyping",
    year: "2026",
    summary: "Describe an app in plain words; get a multi-page, clickable React prototype.",
    tagline: "Type an idea, get an app you can click. From prompt to prototype in one go.",
    description:
      "ForgeFlow turns a prompt into a structured spec, then into a multi-page React app you can click through live, refine in plain words and push to GitHub.",
    problem:
      "Going from an idea to something you can click usually means hand-building layouts, components and a preview setup first.",
    solution:
      "An AI prompt-to-code pipeline with a full project workspace: JWT auth, saved projects, up to 3 pages per generation, and Sandpack previews with 8+ reusable section types.",
    architecture: [
      "Next.js + React + TypeScript workspace with Sandpack live preview",
      "Go Fiber API for generation, projects and auth",
      "PostgreSQL for users and projects",
      "OpenAI for the prompt → spec → React pipeline",
    ],
    decisions: [
      "Preview runs in the browser with Sandpack, no preview servers.",
      "Generation goes through a structured spec, not straight to code.",
    ],
    challenges: ["Keeping generated multi-page apps coherent across prompt edits."],
    stack: ["Next.js", "React", "TypeScript", "Go", "PostgreSQL", "OpenAI", "Sandpack"],
    accent: "#c8bfae",
    links: [
      { label: "Live", href: "https://forge-flow-tau.vercel.app" },
      { label: "GitHub", href: "https://github.com/shagun101pareek/ForgeFlow" },
    ],
    image: "/projects/forgeflow.jpg",
  },
  {
    slug: "motionplay",
    number: "06",
    title: "MotionPlay",
    category: "Realtime · Games",
    year: "2026",
    summary: "Multiplayer games you play with your phone as a motion controller.",
    tagline: "Your phone is the controller. Tilt it, swing it, and play together on one screen.",
    description:
      "MotionPlay turns smartphones into wireless motion controllers: scan a QR code to pair, then play 10+ games together on a shared screen.",
    problem:
      "Phone-as-controller games usually need an app install or fiddly pairing. MotionPlay works in any phone browser.",
    solution:
      "QR pairing, low-latency Socket.IO rooms for up to 50 players, and a motion engine that turns 3-axis phone orientation into game input, with calibration and gesture mapping per game.",
    architecture: [
      "Next.js lobby and Phaser / Three.js games on the shared screen",
      "Mobile controller page reading device orientation",
      "Express + Socket.IO server for rooms, sessions and live input",
    ],
    decisions: ["Normalise phone motion before it leaves the device, so every game reads the same input."],
    challenges: ["Keeping play smooth when input comes from a separate device over Wi-Fi."],
    stack: ["Next.js", "React", "Phaser", "Three.js", "Node.js", "Express", "Socket.IO"],
    accent: "#9fb0c2",
    links: [{ label: "GitHub", href: "https://github.com/shagun101pareek/MotionPlay" }],
    comingSoon: true,
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAllProjectSlugs(): string[] {
  return PROJECTS.map((project) => project.slug);
}
