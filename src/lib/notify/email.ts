import "server-only";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

const SIMPLE_EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

/**
 * Sends a plain-text notice to the team inbox through Gmail SMTP.
 * Needs GMAIL_APP_PASSWORD (a Google "app password" for the team mailbox). When it is not set,
 * or sending fails, nothing happens: the inquiry is already saved and visible in the admin.
 */
export async function notifyTeam(subject: string, lines: string[], replyTo?: string): Promise<void> {
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!pass) return;
  const inbox = siteConfig.contact.email;
  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: inbox, pass },
      connectionTimeout: 8000,
      socketTimeout: 8000,
    });
    await transport.sendMail({
      from: `"${siteConfig.brand.name}" <${inbox}>`,
      to: inbox,
      subject,
      text: lines.join("\n"),
      ...(replyTo && SIMPLE_EMAIL.test(replyTo) ? { replyTo } : {}),
    });
  } catch (err) {
    console.error("team notification failed", err instanceof Error ? err.message : err);
  }
}
