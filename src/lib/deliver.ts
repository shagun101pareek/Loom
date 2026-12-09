/**
 * Sends a visitor's note to me on every channel that is set up:
 *   - Email via Resend (RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL)
 *   - Telegram, as an instant push on my phone (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID)
 * It counts as delivered if any one channel accepts it.
 */
export type DeliveryResult = "sent" | "unconfigured" | "failed";

type Note = {
  subject: string;
  text: string;
  /** The visitor's address, so replying to the email answers them. */
  replyTo?: string;
};

async function viaEmail(note: Note, apiKey: string): Promise<boolean> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL ?? "shagunpareek2421@gmail.com"],
      ...(note.replyTo ? { reply_to: note.replyTo } : {}),
      subject: note.subject,
      text: note.text,
    }),
  });
  if (!response.ok) console.error("Resend error:", await response.text());
  return response.ok;
}

async function viaTelegram(note: Note, token: string, chatId: string): Promise<boolean> {
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: `${note.subject}\n\n${note.text}`.slice(0, 4000),
      disable_web_page_preview: true,
    }),
  });
  if (!response.ok) console.error("Telegram error:", await response.text());
  return response.ok;
}

export async function deliver(note: Note): Promise<DeliveryResult> {
  const sends: Promise<boolean>[] = [];
  const resendKey = process.env.RESEND_API_KEY;
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChat = process.env.TELEGRAM_CHAT_ID;

  if (resendKey) sends.push(viaEmail(note, resendKey).catch(() => false));
  if (tgToken && tgChat) sends.push(viaTelegram(note, tgToken, tgChat).catch(() => false));
  if (!sends.length) return "unconfigured";

  const results = await Promise.all(sends);
  return results.some(Boolean) ? "sent" : "failed";
}
