import { EngineeringComposition } from "@/components/engineering-composition";

const SKILLS = [
  "Next.js",
  "React",
  "Node.js",
  "MongoDB",
  "APIs",
  "Product Engineering",
] as const;

/** Present chapter — editorial type + abstract engineering composition. */
export function WhereIWorkHero() {
  return (
    <article className="work-chapter">
      <div className="work-chapter-copy" data-work-reveal="copy">
        <p className="work-chapter-index" aria-hidden="true">
          02. <span />
        </p>
        <p className="work-chapter-eyebrow">My current chapter · 2026</p>

        <h2 className="work-chapter-title">
          <span className="block font-light">Where</span>
          <span className="block font-medium">I Work</span>
        </h2>

        <p className="work-chapter-role">Full-Stack Developer Intern</p>
        <p className="work-chapter-company">@ Stance Health</p>

        <p className="work-chapter-blurb">
          Building across the stack, connecting interfaces, APIs and data to make
          complex healthcare workflows feel simple.
        </p>

        <ul className="work-skills" aria-label="Technologies">
          {SKILLS.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>

        <p className="work-chapter-hint">
          Scroll to explore
          <span className="work-chapter-hint-arrow" aria-hidden="true">
            ↓
          </span>
        </p>
      </div>

      <div className="work-chapter-media" data-work-reveal="scene">
        <EngineeringComposition />
      </div>
    </article>
  );
}

/** Past chapter — revealed when the present page slides up. */
export function WhereIUsedToWork() {
  return (
    <article className="work-chapter work-chapter-past-layout">
      <div className="work-chapter-copy">
        <p className="work-chapter-index" aria-hidden="true">
          03. <span />
        </p>
        <p className="work-chapter-eyebrow">Earlier rooms</p>
        <h2 className="work-chapter-title work-chapter-title-compact">
          <span className="block font-light">Where I</span>
          <span className="block font-medium">Used to Work</span>
        </h2>
        <p className="work-chapter-blurb">
          Before Stance — learning by shipping, studying systems, and finding the
          craft in connecting product to code.
        </p>
        <ul className="work-past-list">
          <li>
            <span>Campus &amp; self-directed builds</span>
            <span>Foundations</span>
          </li>
          <li>
            <span>Freelance &amp; side projects</span>
            <span>Practice</span>
          </li>
          <li>
            <span>Open experiments</span>
            <span>Curiosity</span>
          </li>
        </ul>
      </div>

      <div className="work-chapter-media work-chapter-media-quiet">
        <div className="work-quiet-stage" aria-hidden="true">
          <div className="work-quiet-card">
            <span className="eng-label">archive</span>
            <p>Notes · sketches · early APIs</p>
          </div>
          <div className="work-quiet-card work-quiet-card-2">
            <span className="eng-label">stack</span>
            <p>React · Node · Mongo</p>
          </div>
          <div className="work-quiet-orb" />
        </div>
      </div>
    </article>
  );
}
