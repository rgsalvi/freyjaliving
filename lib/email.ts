type Email = { to: string; subject: string; text: string; replyTo?: string };

/** Throws if the email could not be handed to Resend. */
export async function sendEmail({ to, subject, text, replyTo }: Email) {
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
      ...(replyTo && { reply_to: replyTo }),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.message ?? `Resend answered ${response.status}.`);
  }
}
