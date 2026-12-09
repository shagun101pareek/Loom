import { existsSync } from "node:fs";
import path from "node:path";
import type { AboutAssets } from "@/components/about/about-view";
import { JOURNEY_CHAPTERS } from "@/content/journey";

function firstExisting(dir: string, names: string[], base = "/about"): string | null {
  for (const name of names) {
    if (existsSync(path.join(dir, name))) return `${base}/${name}`;
  }
  return null;
}

/** Journey photos live at public/journey/<chapter id>.(jpg|png|webp). */
function resolveJourneyPhotos(): Record<string, string | null> {
  const dir = path.join(process.cwd(), "public", "journey");
  return Object.fromEntries(
    JOURNEY_CHAPTERS.map((chapter) => [
      chapter.id,
      firstExisting(
        dir,
        ["jpg", "jpeg", "png", "webp"].map((ext) => `${chapter.id}.${ext}`),
        "/journey",
      ),
    ]),
  );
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
    journeyPhotos: resolveJourneyPhotos(),
  };
}
