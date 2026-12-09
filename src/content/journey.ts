export type JourneyChapter = {
  id: string;
  index: string;
  title: string;
  /** The role (or degree), shown beside the photo and under the title. */
  role: string;
  timeline: string;
  /** What I took away from this stop, a few short lines; a stop can have none. */
  points: string[];
  technologies: string[];
  /** One big word that drifts behind this stop on the line. */
  word: string;
  /**
   * The photo that opens beside this stop, at public/journey/<id>.jpg (or .png
   * / .webp). `focus` is the point to frame (percent across, percent down) and
   * `zoom` how far to crop in toward it.
   */
  photo: { alt: string; focus: [number, number]; zoom: number };
};

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: "thapar",
    index: "01",
    title: "Thapar Institute",
    role: "B.Tech in Biotechnology, minor in Computer Science",
    timeline: "2022 - 2026",
    points: [],
    technologies: [],
    word: "CODE",
    photo: { alt: "Shagun at Thapar Institute", focus: [45, 60], zoom: 1.35 },
  },
  {
    id: "unacademy",
    index: "02",
    title: "Unacademy",
    role: "Software Developer Intern",
    timeline: "June - Dec 2025",
    points: [
      "Real users find the edge cases you never thought to test",
      "Good code is code the next person can read without asking you",
      "Ship small, ask early, and let feedback steer the next version",
      "Cost and simplicity are features too, not afterthoughts",
    ],
    technologies: ["Next.js", "TypeScript", "React", "Go"],
    word: "PRODUCT",
    photo: { alt: "Shagun at Unacademy", focus: [20, 35], zoom: 1.25 },
  },
  {
    id: "stance",
    index: "03",
    title: "Stance Health",
    role: "Full-Stack Developer Intern",
    timeline: "June 2026 - Present",
    points: [
      "In healthcare, a missed message can mean a missed patient, so reliability comes first",
      "Automate the repetitive work so people can spend their time on care",
      "Owning a system end to end changes how you think about every layer",
      "At a startup, you learn fast because there is always a new hat to wear",
    ],
    technologies: ["MongoDB", "n8n", "TeleCRM", "React Native", "GraphQL"],
    word: "HEALTH",
    photo: { alt: "Shagun at Stance Health", focus: [50, 20], zoom: 1.6 },
  },
];
