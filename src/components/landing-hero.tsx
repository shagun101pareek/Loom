type LandingHeroProps = {
  /** The live intro settles these names. Decorative copies stay still. */
  settle?: boolean;
};

/** The page she pushes open. Both split halves paint this same frame. */
export function LandingHero({ settle = true }: LandingHeroProps) {
  return (
    <div className="landing-hero relative h-full min-h-full w-full bg-white text-[#171717]">
      <div className="flex h-full min-h-full w-full flex-col items-center justify-center px-6 text-center">
        <p className="landing-meta landing-hello" style={{ "--i": 1 } as React.CSSProperties}>
          Hello, I&apos;m
        </p>
        <h1
          {...(settle ? { "data-intro-name": "" } : {})}
          className="landing-name text-foreground"
        >
          <span className="block">Shagun</span>
          <span className="block landing-name-last">Pareek</span>
        </h1>
        <p className="landing-meta landing-role" style={{ "--i": 2 } as React.CSSProperties}>
          <span className="landing-rule" aria-hidden="true" />
          Building thoughtful products, from interface to infrastructure
          <span className="landing-rule" aria-hidden="true" />
        </p>
      </div>

      <div className="landing-meta landing-bottom" aria-hidden="true" style={{ "--i": 3 } as React.CSSProperties}>
        <span className="landing-scroll">
          Scroll to open
          <span className="landing-scroll-line" />
        </span>
      </div>
    </div>
  );
}
