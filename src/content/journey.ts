export type JourneyMotif = "lab" | "study" | "studio" | "care";

export type JourneyChapter = {
  id: string;
  index: string;
  title: string;
  place: string;
  timeline: string;
  description: string;
  technologies: string[];
  motif: JourneyMotif;
};

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: "biotechnology",
    index: "01",
    title: "Biotechnology",
    place: "Where it began",
    timeline: "The first chapter",
    description:
      "Started in the life sciences — curious about systems, structure, and how complex processes stay coherent.",
    technologies: ["Life sciences", "Systems thinking", "Structure", "Curiosity"],
    motif: "lab",
  },
  {
    id: "computer-science",
    index: "02",
    title: "Computer Science",
    place: "Studies",
    timeline: "The turn toward software",
    description:
      "Discovering programming and software engineering — the same curiosity for systems, now shaped into interfaces, data, and products people can use.",
    technologies: ["TypeScript", "JavaScript", "Algorithms", "APIs", "Systems"],
    motif: "study",
  },
  {
    id: "unacademy",
    index: "03",
    title: "Unacademy / Airlearn",
    place: "Product engineering",
    timeline: "Professional chapter",
    description:
      "Building CMS tools, AI-powered dashboards, and production applications — learning how software behaves once people depend on it.",
    technologies: ["React", "CMS", "Dashboards", "AI tooling", "Production"],
    motif: "studio",
  },
  {
    id: "stance",
    index: "04",
    title: "Stance Health",
    place: "Full-Stack Developer Intern",
    timeline: "2026 — Present",
    description:
      "Building full-stack products, dashboards, and integrations — connecting interfaces, APIs, and data so healthcare workflows feel clearer.",
    technologies: ["Next.js", "React", "Node.js", "MongoDB", "APIs"],
    motif: "care",
  },
];
