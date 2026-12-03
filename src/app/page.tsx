import { LandingCover } from "@/components/landing-cover";
import { PortfolioIntroTransition } from "@/components/portfolio-intro-transition";
import { SplitRevealTransition } from "@/components/split-reveal-transition";
import { resolveAboutAssets } from "@/lib/about-assets";

export default function Home() {
  const aboutAssets = resolveAboutAssets();

  return (
    <PortfolioIntroTransition cover={<LandingCover />}>
      <SplitRevealTransition aboutAssets={aboutAssets} />
    </PortfolioIntroTransition>
  );
}
