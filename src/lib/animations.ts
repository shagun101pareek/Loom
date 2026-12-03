export const EASE = {
  out: "power2.out",
  inOut: "power2.inOut",
  expo: "expo.out",
  soft: "power3.out",
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
