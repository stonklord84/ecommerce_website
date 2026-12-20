import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { site } from "./site";

// Customer emails go out through the info@ Zoho mailbox, so they land in its Sent folder
// and replies come straight back to it. ZOHO_SMTP_PASSWORD is a Zoho *app* password
// (accounts.zoho.com → Security → App Passwords), not the account's login password.
const user = site.email;
const pass = process.env.ZOHO_SMTP_PASSWORD;

let transport: Transporter | undefined;

export type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
};

export async function sendEmail({ to, subject, html, text, attachments }: Email) {
  if (!pass) throw new Error("Missing ZOHO_SMTP_PASSWORD. Add it to .env (see .env.example).");
  transport ??= nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  await transport.sendMail({
    from: { name: "LUMIÈRE EAST", address: user },
    to,
    // The owner gets a copy of every customer email.
    bcc: user,
    replyTo: user,
    subject,
    html,
    text,
    attachments,
  });
}
