"use client";

import { useState, type FormEvent } from "react";
import { mailtoHref } from "@/lib/mail-fallback";

const MOODS = ["Loved it", "Nice", "It’s okay", "Could be better"] as const;

type Status =
  | { type: "idle" }
  | { type: "sending" }
  | { type: "sent"; name: string }
  | { type: "error"; message: string }
  | { type: "fallback"; href: string };

/** A small feedback note on the site itself, anonymous unless they sign it. */
export function FeedbackCard() {
  const [mood, setMood] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ type: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = String(data.get("feedback") ?? "").trim();
    const name = String(data.get("signed") ?? "").trim();
    if (!mood && !message) {
      setStatus({ type: "error", message: "Pick a feeling or write a line first." });
      return;
    }
    setStatus({ type: "sending" });
    const fallback = {
      type: "fallback" as const,
      href: mailtoHref(
        `[Portfolio feedback] ${mood ?? "A note"}`,
        `Feeling: ${mood ?? "none"}\n\n${message || "(no message)"}${name ? `\n\n${name}` : ""}`,
      ),
    };
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, message, name }),
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !payload.ok) {
        setStatus(
          response.status >= 500
            ? fallback
            : { type: "error", message: payload.message ?? "Couldn’t send that. Try again?" },
        );
        return;
      }
      setStatus({ type: "sent", name });
    } catch {
      setStatus(fallback);
    }
  }

  if (status.type === "sent") {
    return (
      <div className="fb-card is-sent" role="status">
        <p className="fb-thanks-mark" aria-hidden="true">
          ✓
        </p>
        <p className="fb-thanks-title">Thank you{status.name ? `, ${status.name}` : ""}.</p>
        <p className="fb-thanks-text">
          It landed in my inbox. I read every note, and it genuinely helps me make this better.
        </p>
        <button
          type="button"
          className="fb-again"
          onClick={() => {
            setMood(null);
            setStatus({ type: "idle" });
          }}
        >
          Leave another
        </button>
      </div>
    );
  }

  return (
    <form className="fb-card" onSubmit={onSubmit} noValidate>
      <p className="fb-sub">How did this portfolio feel? Honest is good. I’d love to hear it.</p>

      <div className="fb-moods" role="radiogroup" aria-label="How did it feel?">
        {MOODS.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={mood === option}
            className={`fb-mood${mood === option ? " is-on" : ""}`}
            onClick={() => setMood(mood === option ? null : option)}
          >
            {option}
          </button>
        ))}
      </div>

      <label className="fb-field">
        <span>One thing I could do better</span>
        <textarea name="feedback" rows={3} maxLength={2000} placeholder="Anything: design, content, a bug…" />
      </label>

      <label className="fb-field">
        <span>Sign it (optional)</span>
        <input name="signed" type="text" maxLength={80} autoComplete="name" placeholder="Your name" />
      </label>

      <div className="fb-actions">
        <button type="submit" className="fb-send" disabled={status.type === "sending"}>
          {status.type === "sending" ? "Sending…" : "Send feedback"} <span aria-hidden="true">→</span>
        </button>
        {status.type === "error" ? (
          <p className="fb-error" aria-live="polite">
            {status.message}
          </p>
        ) : null}
        {status.type === "fallback" ? (
          <p className="fb-error is-fallback" aria-live="polite">
            My mail robot is napping, but your feedback is ready.{" "}
            <a href={status.href}>Send it from your email app →</a>
          </p>
        ) : null}
      </div>
    </form>
  );
}
