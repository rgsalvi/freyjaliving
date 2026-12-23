import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** A picture in email-images/, shown by the HTML as cid:<id>. */
export type InlineImage = { id: string; file: string; type: string };

type Email = {
  to: string;
  subject: string;
  text: string;
  /** The designed version. Email apps that can't show it use the text. */
  html?: string;
  images?: InlineImage[];
  replyTo?: string;
};

/** Pictures travel inside the email, so they show without a website to load from. */
const attach = async ({ id, file, type }: InlineImage) => ({
  filename: file,
  content: await readFile(join(process.cwd(), "email-images", file), "base64"),
  content_id: id,
  content_type: type,
});

/** Throws if the email could not be handed to Resend. */
export async function sendEmail({
  to,
  subject,
  text,
  html,
  images = [],
  replyTo,
}: Email) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is missing in Vercel for this environment.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from:
        process.env.ENQUIRY_FROM_EMAIL ||
        "Freyja Living <onboarding@resend.dev>",
      to: [to],
      subject,
      text,
      ...(html && { html }),
      ...(images.length > 0 && {
        attachments: await Promise.all(images.map(attach)),
      }),
      ...(replyTo && { reply_to: replyTo }),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.message ?? `Resend answered ${response.status}.`);
  }
}
