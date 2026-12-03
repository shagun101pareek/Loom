/**
 * About cover flash shown under the landing name doors for the brief
 * open animation before revealing About on the home route.
 * Mirrors the real About cover so the handoff feels continuous.
 */
export function AboutDoorPreview() {
  return (
    <div className="about-door-preview" aria-hidden="true">
      <p className="about-door-preview-label">A little about me</p>

      <p className="about-door-preview-title">ABOUT&nbsp;ME</p>

      <div className="about-door-preview-portrait">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/about/portrait.png"
          alt=""
          className="about-door-preview-portrait-img"
          draggable={false}
        />
      </div>

      <p className="about-door-preview-title about-door-preview-title-stroke">
        ABOUT&nbsp;ME
      </p>
    </div>
  );
}
