import { google } from "googleapis";

import { envServer } from "@/lib/env.server";

type Recipient = string | string[];

interface SendSystemEmailOptions {
  to: Recipient;
  subject: string;
  html?: string;
  text?: string;
  cc?: Recipient;
  bcc?: Recipient;
  replyTo?: string;
}

let gmailClient: ReturnType<typeof google.gmail> | null = null;

function formatRecipients(value?: Recipient) {
  if (!value) return "";
  return Array.isArray(value) ? value.join(", ") : value;
}

function getGmailClient() {
  if (gmailClient) {
    return gmailClient;
  }

  const oauth2Client = new google.auth.OAuth2(
    envServer.GMAIL_CLIENT_ID,
    envServer.GMAIL_CLIENT_SECRET,
  );

  oauth2Client.setCredentials({
    refresh_token: envServer.GMAIL_REFRESH_TOKEN,
  });

  gmailClient = google.gmail({ version: "v1", auth: oauth2Client });

  return gmailClient;
}

function encodeMessage(message: string) {
  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function sendSystemEmail({
  to,
  subject,
  html,
  text,
  cc,
  bcc,
  replyTo,
}: SendSystemEmailOptions) {
  const gmail = getGmailClient();
  const encodedSubject = Buffer.from(subject, "utf8").toString("base64");
  const subjectHeader = `=?utf-8?B?${encodedSubject}?=`;

  const content =
    html ??
    text ??
    "Olá! Recebemos sua solicitação e entraremos em contato em breve.";
  const isHtml = Boolean(html);
  const headers = [
    `From: New Cycle Reabilitação <${envServer.GMAIL_FROM}>`,
    `To: ${formatRecipients(to)}`,
    `Subject: ${subjectHeader}`,
    "MIME-Version: 1.0",
    `Content-Type: ${isHtml ? "text/html" : "text/plain"}; charset="UTF-8"`,
  ];

  if (cc) {
    headers.splice(2, 0, `Cc: ${formatRecipients(cc)}`);
  }

  if (bcc) {
    headers.splice(2, 0, `Bcc: ${formatRecipients(bcc)}`);
  }

  if (replyTo) {
    headers.splice(2, 0, `Reply-To: ${replyTo}`);
  }

  const message = `${headers.join("\n")}\n\n${content}`;
  const raw = encodeMessage(message);

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });
}
