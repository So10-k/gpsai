import { NextResponse } from "next/server";
import { verifyCron } from "@/lib/cron-auth";
import { sendEmail } from "@/lib/email";

async function handle(req: Request) {
  if (!verifyCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ skipped: true });
  }
  const n = await sendEmail({
    to: process.env.PARENT_SUMMARY_TO || "noreply@example.com",
    subject: "GPS AI weekly summary",
    text: "Configure parent roster and templates for production.",
  });
  return NextResponse.json({ sent: n });
}

export const GET = handle;
export const POST = handle;
