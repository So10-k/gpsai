import { Resend } from "resend";
import { env } from "@/lib/env";
import { log } from "@/lib/logger";

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    log("info", "email_skipped_no_resend", { subject: params.subject });
    return false;
  }
  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: env.RESEND_FROM,
    to: params.to,
    subject: params.subject,
    text: params.text,
  });
  if (error) {
    log("warn", "email_send_failed", { error: String(error) });
    return false;
  }
  return true;
}
