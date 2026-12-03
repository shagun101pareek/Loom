import { existsSync } from "node:fs";
import path from "node:path";
import type { AboutAssets } from "@/components/about/about-view";

function firstExisting(dir: string, names: string[]): string | null {
  for (const name of names) {
    if (existsSync(path.join(dir, name))) return `/about/${name}`;
  }
  return null;
}

export function resolveAboutAssets(): AboutAssets {
  const dir = path.join(process.cwd(), "public", "about");
  return {
    portraitSrc: firstExisting(dir, [
      "portrait.png",
      "portrait.webp",
      "portrait.jpg",
      "portrait.jpeg",
    ]),
    gallery: [
      existsSync(path.join(dir, "gallery-01.jpg")),
      existsSync(path.join(dir, "gallery-02.jpg")),
      existsSync(path.join(dir, "gallery-03.jpg")),
    ],
  };
}
