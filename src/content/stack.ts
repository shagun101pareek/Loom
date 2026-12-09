export type StackCategoryId =
  | "frontend"
  | "backend"
  | "databases"
  | "infra"
  | "additional";

export type StackItem = {
  id: string;
  name: string;
  category: StackCategoryId;
  blurb: string;
  related: string[];
};

export const STACK_CATEGORIES: {
  id: StackCategoryId;
  label: string;
  description: string;
}[] = [
  {
    id: "frontend",
    label: "Frontend",
    description: "Interfaces, motion, and the surfaces people touch.",
  },
  {
    id: "backend",
    label: "Backend",
    description: "Services, APIs, and the logic that holds products together.",
  },
  {
    id: "databases",
    label: "Databases",
    description: "Persistence, modeling, and the shape of application data.",
  },
  {
    id: "infra",
    label: "Tools & Infrastructure",
    description: "Shipping, hosting, and the paths between environments.",
  },
  {
    id: "additional",
    label: "Additional",
    description: "Realtime, motion, and AI tooling woven into products.",
  },
];

/** Technologies grounded in shipped work and the public profile. */
export const STACK_ITEMS: StackItem[] = [
  {
    id: "react",
    name: "React",
    category: "frontend",
    blurb: "Component systems and interactive product UI.",
    related: ["nextjs", "typescript", "tailwind", "motion"],
  },
  {
    id: "nextjs",
    name: "Next.js",
    category: "frontend",
    blurb: "App Router products, SSR/SSG surfaces, and route architecture.",
    related: ["react", "typescript", "vercel", "tailwind"],
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "frontend",
    blurb: "Typed contracts across UI, APIs, and shared packages.",
    related: ["react", "nextjs", "nodejs", "prisma"],
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "frontend",
    blurb: "Language foundation for browsers, Node, and tooling.",
    related: ["typescript", "nodejs", "react"],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "frontend",
    blurb: "Utility-first styling for fast, consistent composition.",
    related: ["react", "nextjs", "html", "css"],
  },
  {
    id: "html",
    name: "HTML",
    category: "frontend",
    blurb: "Semantic structure and accessible document foundations.",
    related: ["css", "javascript", "react"],
  },
  {
    id: "css",
    name: "CSS",
    category: "frontend",
    blurb: "Layout, typography, and intentional visual systems.",
    related: ["html", "tailwind", "gsap"],
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "backend",
    blurb: "Server runtimes for APIs, workers, and realtime rooms.",
    related: ["express", "typescript", "rest", "socketio"],
  },
  {
    id: "express",
    name: "Express.js",
    category: "backend",
    blurb: "Lean HTTP servers and middleware-based APIs.",
    related: ["nodejs", "rest", "jwt", "socketio"],
  },
  {
    id: "go",
    name: "Go",
    category: "backend",
    blurb: "Typed services, used in ForgeFlow’s Fiber API.",
    related: ["postgresql", "rest", "docker"],
  },
  {
    id: "rest",
    name: "REST APIs",
    category: "backend",
    blurb: "Resource-oriented interfaces between clients and services.",
    related: ["nodejs", "express", "go", "jwt"],
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "databases",
    blurb: "Document stores for product data and flexible schemas.",
    related: ["nodejs", "express", "rest"],
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "databases",
    blurb: "Relational persistence for structured product systems.",
    related: ["prisma", "sql", "nodejs", "go"],
  },
  {
    id: "redis",
    name: "Redis",
    category: "databases",
    blurb: "Queues, rate limits, and worker heartbeats.",
    related: ["nodejs", "docker", "postgresql"],
  },
  {
    id: "prisma",
    name: "Prisma",
    category: "databases",
    blurb: "Typed ORM and migrations over PostgreSQL.",
    related: ["postgresql", "typescript", "nodejs"],
  },
  {
    id: "sql",
    name: "SQL",
    category: "databases",
    blurb: "Querying and modeling relational data with intent.",
    related: ["postgresql", "prisma", "mongodb"],
  },
  {
    id: "git",
    name: "Git",
    category: "infra",
    blurb: "Version control and collaborative change history.",
    related: ["github", "docker"],
  },
  {
    id: "github",
    name: "GitHub",
    category: "infra",
    blurb: "Source hosting, reviews, and Actions-based CI.",
    related: ["git", "docker", "vercel"],
  },
  {
    id: "docker",
    name: "Docker",
    category: "infra",
    blurb: "Local infra and containerized API/worker/web images.",
    related: ["postgresql", "redis", "aws"],
  },
  {
    id: "postman",
    name: "Postman",
    category: "infra",
    blurb: "Exploring and verifying HTTP APIs during development.",
    related: ["rest", "nodejs", "express"],
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "infra",
    blurb: "Frontend and Next.js deployments close to the edge.",
    related: ["nextjs", "github", "railway"],
  },
  {
    id: "railway",
    name: "Railway",
    category: "infra",
    blurb: "Hosting APIs and services alongside product frontends.",
    related: ["nodejs", "postgresql", "vercel"],
  },
  {
    id: "aws",
    name: "AWS",
    category: "infra",
    blurb: "Cloud primitives explored for deployment and infrastructure.",
    related: ["docker", "github"],
  },
  {
    id: "gsap",
    name: "GSAP",
    category: "additional",
    blurb: "Timeline animation and ScrollTrigger storytelling.",
    related: ["motion", "css", "react"],
  },
  {
    id: "motion",
    name: "Motion",
    category: "additional",
    blurb: "Component-level motion and micro-interactions.",
    related: ["gsap", "react", "nextjs"],
  },
  {
    id: "socketio",
    name: "Socket.IO",
    category: "additional",
    blurb: "Realtime rooms and low-latency controller input.",
    related: ["nodejs", "express", "react"],
  },
  {
    id: "openai",
    name: "OpenAI APIs",
    category: "additional",
    blurb: "LLM-backed generation and structured AI workflows.",
    related: ["go", "nodejs", "typescript"],
  },
  {
    id: "jwt",
    name: "JWT",
    category: "additional",
    blurb: "Stateless auth tokens for role-aware APIs.",
    related: ["express", "rest", "nodejs"],
  },
];

export type BuildLayer = {
  id: string;
  label: string;
  /** Painted on the container, two short lines. */
  crate: [string, string];
  detail: string;
  tools: string[];
  /** Layers this one talks to, the system, not the list. */
  links: string[];
  color: string;
  ink: string;
};

export const BUILD_FLOW: BuildLayer[] = [
  {
    id: "frontend",
    label: "Frontend",
    crate: ["FRONT", "END"],
    detail: "Interfaces people use every day.",
    tools: ["React.js", "Next.js", "React Native", "HTML5", "CSS3", "Tailwind CSS", "Redux Toolkit"],
    links: [],
    color: "#ff6a43",
    ink: "#141217",
  },
  {
    id: "backend",
    label: "Backend",
    crate: ["BACK", "END"],
    detail: "APIs, auth and real-time services.",
    tools: ["Node.js", "Express.js", "Go", "RESTful APIs", "WebSockets", "JWT Authentication", "Prisma ORM", "GraphQL"],
    links: [],
    color: "#f0b44c",
    ink: "#141217",
  },
  {
    id: "databases",
    label: "Databases",
    crate: ["DATA", "BASES"],
    detail: "Where the data lives and gets queried.",
    tools: ["MongoDB", "PostgreSQL", "MySQL", "SQLite"],
    links: [],
    color: "#a3bba1",
    ink: "#141217",
  },
  {
    id: "devops",
    label: "DevOps & Cloud",
    crate: ["DEVOPS", "& CLOUD"],
    detail: "Shipping, hosting and keeping it running.",
    tools: ["Git", "GitHub", "GitHub Actions", "Docker", "Linux", "AWS", "Firebase", "CI/CD"],
    links: [],
    color: "#ece3d2",
    ink: "#141217",
  },
  {
    id: "tools",
    label: "Tools & Integrations",
    crate: ["TOOLS &", "INTEGRATIONS"],
    detail: "Automation, messaging and mobile tooling.",
    tools: ["n8n", "TeleCRM", "Interakt WhatsApp API", "Android Studio", "Expo", "Sandpack"],
    links: [],
    color: "#d9a39b",
    ink: "#141217",
  },
  {
    id: "ai",
    label: "AI & Data",
    crate: ["AI &", "DATA"],
    detail: "LLM workflows and structured data.",
    tools: ["OpenAI APIs", "Gemini APIs", "MCP", "Prompt Engineering", "LLM Workflows", "Structured Data Processing"],
    links: [],
    color: "#c8bfae",
    ink: "#141217",
  },
];
