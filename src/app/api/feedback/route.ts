import { NextResponse } from "next/server";
import { SITE } from "@/content/site";
import { deliver } from "@/lib/deliver";

type FeedbackBody = {
  mood?: string;
  message?: string;
  name?: string;
};

const MOODS = new Set(["Loved it", "Nice", "It’s okay", "Could be better"]);

/** Feedback on the portfolio, emailed to me (same delivery as the contact form). */
export async function POST(request: Request) {
  let body: FeedbackBody;
  try {
    body = (await request.json()) as FeedbackBody;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request body." }, { status: 400 });
  }

  const mood = body.mood?.trim() ?? "";
  const message = body.message?.trim() ?? "";
  const name = body.name?.trim().slice(0, 80) ?? "";

  if (!message && !mood) {
    return NextResponse.json({ ok: false, message: "Pick a feeling or write a line first." }, { status: 400 });
  }
  if (mood && !MOODS.has(mood)) {
    return NextResponse.json({ ok: false, message: "Unknown feedback option." }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json({ ok: false, message: "That’s a lot, please keep it under 2000 characters." }, { status: 400 });
  }

  const result = await deliver({
    subject: `[Portfolio feedback] ${mood || "A note"}${name ? ` from ${name}` : ""}`,
    text: `Feeling: ${mood || "none"}\nFrom: ${name || "Anonymous"}\n\n${message || "(no message)"}`,
  });

  if (result === "sent") return NextResponse.json({ ok: true });
  return NextResponse.json(
    { ok: false, message: `Couldn’t send right now. Please email ${SITE.email}.` },
    { status: result === "unconfigured" ? 503 : 502 },
  );
}
