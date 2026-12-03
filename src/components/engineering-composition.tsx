"use client";

import { useState } from "react";

type PanelId = "frontend" | "api" | "dashboard" | "database" | "integrations";

/**
 * Layered abstract engineering canvas for “Where I Work”.
 * Built from real UI pieces — not a flat background image.
 */
export function EngineeringComposition() {
  const [active, setActive] = useState<PanelId | null>(null);

  const hover = (id: PanelId) => ({
    onMouseEnter: () => setActive(id),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(id),
    onBlur: () => setActive(null),
  });

  return (
    <div className="eng-canvas" aria-label="Full-stack engineering composition">
      <svg className="eng-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          className={active === "frontend" || active === "dashboard" ? "is-lit" : undefined}
          d="M 22 28 C 30 36, 38 42, 48 48"
          fill="none"
        />
        <path
          className={active === "api" || active === "dashboard" ? "is-lit" : undefined}
          d="M 72 22 C 68 34, 62 42, 55 48"
          fill="none"
        />
        <path
          className={active === "database" || active === "dashboard" ? "is-lit" : undefined}
          d="M 78 58 C 70 56, 62 54, 56 52"
          fill="none"
        />
        <path
          className={active === "integrations" || active === "database" ? "is-lit" : undefined}
          d="M 78 78 C 72 70, 76 64, 80 60"
          fill="none"
        />
        <circle cx="48" cy="48" r="0.9" className="eng-node" />
        <circle cx="22" cy="28" r="0.7" className="eng-node eng-node-blush" />
        <circle cx="72" cy="22" r="0.7" className="eng-node" />
        <circle cx="78" cy="58" r="0.7" className="eng-node eng-node-sage" />
        <circle cx="78" cy="78" r="0.7" className="eng-node eng-node-blush" />
      </svg>

      <div
        className={`eng-panel eng-frontend${active === "frontend" ? " is-active" : ""}`}
        {...hover("frontend")}
        tabIndex={0}
      >
        <div className="eng-panel-head">
          <span className="eng-dot eng-dot-blush" />
          <span className="eng-label">frontend</span>
          <span className="eng-badge">React</span>
        </div>
        <pre className="eng-code eng-code-dark">
          <code>
            <span className="tok-kw">export function</span>{" "}
            <span className="tok-fn">CareBoard</span>() {"{"}
            {"\n"}
            {"  "}
            <span className="tok-kw">const</span> data ={" "}
            <span className="tok-fn">useCare</span>();
            {"\n"}
            {"  "}
            <span className="tok-kw">return</span> (
            {"\n"}
            {"    "}&lt;<span className="tok-tag">Dashboard</span>{" "}
            <span className="tok-attr">patients</span>=
            {"{"}data{"}"} /&gt;
            {"\n"}
            {"  "});
            {"\n"}
            {"}"}
          </code>
        </pre>
      </div>

      <div
        className={`eng-panel eng-api${active === "api" ? " is-active" : ""}`}
        {...hover("api")}
        tabIndex={0}
      >
        <div className="eng-panel-head">
          <span className="eng-dot eng-dot-sage" />
          <span className="eng-label">api</span>
          <span className="eng-badge">Node</span>
        </div>
        <pre className="eng-code eng-code-light">
          <code>
            <span className="tok-kw">app</span>.
            <span className="tok-fn">get</span>(
            <span className="tok-str">&quot;/programs/:id&quot;</span>,
            {"\n"}
            {"  "}
            <span className="tok-kw">async</span> (req, res) =&gt; {"{"}
            {"\n"}
            {"    "}
            <span className="tok-kw">const</span> row ={" "}
            <span className="tok-kw">await</span> db.
            <span className="tok-fn">find</span>(...);
            {"\n"}
            {"    "}res.
            <span className="tok-fn">json</span>(row);
            {"\n"}
            {"  }"}
            );
          </code>
        </pre>
      </div>

      <div
        className={`eng-panel eng-dashboard${active === "dashboard" ? " is-active" : ""}`}
        {...hover("dashboard")}
        tabIndex={0}
      >
        <div className="eng-browser-bar">
          <span />
          <span />
          <span />
          <p>stance.health · care</p>
        </div>
        <div className="eng-dash">
          <aside className="eng-dash-side" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </aside>
          <div className="eng-dash-main">
            <header className="eng-dash-header">
              <div>
                <p className="eng-dash-kicker">Patient progress</p>
                <p className="eng-dash-title">Care overview</p>
              </div>
              <span className="eng-pill">Live</span>
            </header>

            <div className="eng-dash-grid">
              <div className="eng-card">
                <p>Physiotherapy</p>
                <strong>12 / 16</strong>
                <div className="eng-meter">
                  <i style={{ width: "75%" }} />
                </div>
              </div>
              <div className="eng-card">
                <p>Strength</p>
                <strong>8 / 10</strong>
                <div className="eng-meter eng-meter-blush">
                  <i style={{ width: "80%" }} />
                </div>
              </div>
              <div className="eng-card eng-card-chart">
                <p>Engagement</p>
                <div className="eng-bars" aria-hidden="true">
                  <i style={{ height: "42%" }} />
                  <i style={{ height: "68%" }} />
                  <i style={{ height: "55%" }} />
                  <i style={{ height: "86%" }} />
                  <i style={{ height: "72%" }} />
                </div>
              </div>
              <div className="eng-card eng-card-activity">
                <p>Recent activity</p>
                <ul>
                  <li>Assessment synced</li>
                  <li>Program updated</li>
                  <li>Progress logged</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`eng-panel eng-database${active === "database" ? " is-active" : ""}`}
        {...hover("database")}
        tabIndex={0}
      >
        <div className="eng-panel-head">
          <span className="eng-dot eng-dot-sage" />
          <span className="eng-label">database</span>
          <span className="eng-badge">MongoDB</span>
        </div>
        <ul className="eng-db-list">
          <li>
            <span className="eng-db-icon" aria-hidden="true" />
            patients
          </li>
          <li>
            <span className="eng-db-icon" aria-hidden="true" />
            assessments
          </li>
          <li>
            <span className="eng-db-icon" aria-hidden="true" />
            programs
          </li>
          <li>
            <span className="eng-db-icon" aria-hidden="true" />
            progress_logs
          </li>
        </ul>
      </div>

      <div
        className={`eng-panel eng-integrations${active === "integrations" ? " is-active" : ""}`}
        {...hover("integrations")}
        tabIndex={0}
      >
        <div className="eng-panel-head">
          <span className="eng-dot eng-dot-blush" />
          <span className="eng-label">integrations</span>
        </div>
        <ul className="eng-int-list">
          <li>
            <i className="is-on" aria-hidden="true" />
            TeleCRM
          </li>
          <li>
            <i className="is-on" aria-hidden="true" />
            n8n
          </li>
          <li>
            <i className="is-on" aria-hidden="true" />
            Web Analytics
          </li>
          <li>
            <i aria-hidden="true" />
            Google Sheets
          </li>
        </ul>
      </div>

      <div className="eng-markers" aria-hidden="true">
        <span>React</span>
        <span>Node.js</span>
        <span>MongoDB</span>
      </div>

      <div className="eng-props" aria-hidden="true">
        <span className="eng-book" />
        <span className="eng-book eng-book-2" />
        <span className="eng-note" />
      </div>
    </div>
  );
}
