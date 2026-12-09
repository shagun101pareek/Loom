import { NextResponse } from "next/server";
import { SITE } from "@/content/site";
import { deliver } from "@/lib/deliver";

type ContactBody = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

export async function POST(request: Request) {
  let body: ContactBody;

  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const subject = body.subject?.trim() ?? "";
  const message = body.message?.trim() ?? "";

  if (!name || !email || !subject || !message) {
    return NextResponse.json(
      { ok: false, message: "All fields are required." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, message: "Please provide a valid email address." },
      { status: 400 },
    );
  }

  const result = await deliver({
    subject: `[Portfolio] ${subject}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    replyTo: email,
  });

  if (result === "sent") {
    return NextResponse.json({ ok: true, message: "Message sent. I’ll get back to you soon." });
  }
  return NextResponse.json(
    { ok: false, message: `Couldn’t send right now. Please email ${SITE.email} instead.` },
    { status: result === "unconfigured" ? 503 : 502 },
  );
}
