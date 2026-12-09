import { SITE } from "@/content/site";

/**
 * A pre-filled email to me. The forms use it when the mail service can't
 * deliver (not configured, or down), so a visitor's message is never lost:
 * it opens in their own email app, ready to send.
 */
export function mailtoHref(subject: string, body: string): string {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
