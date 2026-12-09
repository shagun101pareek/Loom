export const SITE = {
  name: "Shagun Pareek",
  shortName: "Shagun",
  role: "Full-Stack Developer",
  availability: "Open to opportunities",
  email: "shagunpareek2421@gmail.com",
  socials: {
    github: "https://github.com/shagun101pareek",
    linkedin: "https://linkedin.com/in/shagunpareek777",
    leetcode: "https://leetcode.com/u/shagun_pareek/",
  },
  resumeUrl: "/resume/Shagun_Pareek_Resume.pdf" as string | null,
} as const;

/**
 * The chapters of the one-page site, in reading order. Everything lives on `/`:
 * scrolling moves from one full-screen chapter to the next.
 */
export const CHAPTERS = [
  { id: "about", label: "About" },
  { id: "journey", label: "Journey" },
  { id: "projects", label: "Projects" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
].map((chapter, index) => ({
  ...chapter,
  index: String(index + 1).padStart(2, "0"),
}));

export type ChapterId = (typeof CHAPTERS)[number]["id"];
