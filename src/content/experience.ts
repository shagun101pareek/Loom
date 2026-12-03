export type ExperienceEntry = {
  id: string;
  chapter: string;
  company: string;
  role: string;
  duration: string;
  location: string;
  overview: string;
  responsibilities: string[];
  contributions: string[];
  outcomes: string[];
  technologies: string[];
  tone: "light" | "dark";
};

/**
 * Experience chapters grounded in existing portfolio copy and public profile.
 * Unacademy / Airlearn are omitted — they are not documented in this repo.
 */
export const EXPERIENCES: ExperienceEntry[] = [
  {
    id: "stance-health",
    chapter: "01",
    company: "Stance Health",
    role: "Full-Stack Developer Intern",
    duration: "2026 — Present",
    location: "Remote / India",
    overview:
      "Building across the stack, connecting interfaces, APIs and data to make complex healthcare workflows feel simple.",
    responsibilities: [
      "Ship product surfaces across frontend and backend for care workflows.",
      "Connect interfaces to APIs and data models used in day-to-day clinical operations.",
      "Collaborate on product engineering decisions that keep healthcare tools readable and reliable.",
    ],
    contributions: [
      "Work across Next.js, React, and Node.js services that power care dashboards and program flows.",
      "Integrate third-party systems such as TeleCRM, n8n, and analytics into product workflows.",
      "Shape data models around patients, assessments, programs, and progress logs.",
    ],
    outcomes: [
      "Helping translate dense healthcare processes into clearer product experiences.",
      "Strengthening the bridge between interface craft and backend reliability.",
    ],
    technologies: [
      "Next.js",
      "React",
      "Node.js",
      "MongoDB",
      "APIs",
      "Product Engineering",
    ],
    tone: "light",
  },
  {
    id: "foundations",
    chapter: "02",
    company: "Campus, freelance & open experiments",
    role: "Builder / Student Engineer",
    duration: "Earlier rooms",
    location: "Self-directed",
    overview:
      "Before Stance — learning by shipping, studying systems, and finding the craft in connecting product to code.",
    responsibilities: [
      "Learn systems by building end-to-end applications and side projects.",
      "Practice product thinking through freelance work and campus builds.",
      "Explore interactive interfaces, APIs, and data modeling through open experiments.",
    ],
    contributions: [
      "Campus and self-directed foundations in full-stack web development.",
      "Freelance and side projects that exercised React, Node, and MongoDB.",
      "Open experiments across real-time systems, AI tooling, and inspection platforms.",
    ],
    outcomes: [
      "A growing archive of notes, sketches, early APIs, and shipped prototypes.",
      "A clearer sense of ownership — from idea to interface to infrastructure.",
    ],
    technologies: ["React", "Node.js", "MongoDB", "TypeScript", "APIs"],
    tone: "dark",
  },
];
