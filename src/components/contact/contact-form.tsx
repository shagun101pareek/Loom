"use client";

import { useState, type FormEvent } from "react";
import { mailtoHref } from "@/lib/mail-fallback";

type Status =
  | { type: "idle" }
  | { type: "submitting" }
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  /** The mail service couldn't deliver: the same note, ready in their email app. */
  | { type: "fallback"; href: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ type: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !subject || !message) {
      setStatus({
        type: "error",
        message: "Please fill in every field before sending.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({
        type: "error",
        message: "That email address doesn’t look valid.",
      });
      return;
    }

    setStatus({ type: "submitting" });
    const fallback = {
      type: "fallback" as const,
      href: mailtoHref(`[Portfolio] ${subject}`, `${message}\n\n${name} (${email})`),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        // Their input was fine: delivery failed, so hand it to their email app.
        setStatus(response.status >= 500 ? fallback : {
          type: "error",
          message: payload.message ?? "Something went wrong. Please try again.",
        });
        return;
      }

      form.reset();
      setStatus({
        type: "success",
        message: payload.message ?? "Message sent, thank you.",
      });
    } catch {
      setStatus(fallback);
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="contact-field">
        <label htmlFor="contact-name">Name</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Your name"
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-email">Email</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-subject">Subject</label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          placeholder="What’s on your mind?"
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          rows={3}
          required
          placeholder="Tell me about the idea, problem, or opportunity."
        />
      </div>

      <div className="contact-actions">
        <button
          type="submit"
          className="contact-submit"
          disabled={status.type === "submitting"}
        >
          {status.type === "submitting" ? "Sending…" : "Send message"}
        </button>

        <div className="contact-feedback" aria-live="polite">
          {status.type === "success" ? (
            <p className="is-success">{status.message}</p>
          ) : null}
          {status.type === "error" ? (
            <p className="is-error">{status.message}</p>
          ) : null}
          {status.type === "fallback" ? (
            <p className="is-fallback">
              My mail robot is napping, but your note is ready.{" "}
              <a href={status.href}>Send it from your email app →</a>
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
