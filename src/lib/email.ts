import "server-only";
import { env } from "./env";

export type Mail = { to: string[]; subject: string; text: string; replyTo?: string };

/**
 * Pluggable email delivery: EMAIL_PROVIDER = resend | smtp | none.
 * Message bodies may contain enquiry details, so they are never logged.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  if (!mail.to.length) return false;
  const from = env.EMAIL_FROM ?? "Amulya Clinic <no-reply@amulyaclinics.in>";
  try {
    if (env.EMAIL_PROVIDER === "resend" && env.RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: mail.to, subject: mail.subject, text: mail.text, reply_to: mail.replyTo }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error(`[email] resend responded ${res.status}`);
      return res.ok;
    }
    if (env.EMAIL_PROVIDER === "smtp" && env.SMTP_HOST) {
      const nodemailer = await import("nodemailer");
      const transport = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: (env.SMTP_PORT ?? 587) === 465,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
      });
      await transport.sendMail({ from, to: mail.to, subject: mail.subject, text: mail.text, replyTo: mail.replyTo });
      return true;
    }
  } catch (e) {
    console.error("[email] delivery failed:", e instanceof Error ? e.name : "unknown error");
    return false;
  }
  return false; // provider "none" or not configured
}
