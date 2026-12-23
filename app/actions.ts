"use server";

import { site } from "@/content/site";
import {
  enquiryEmail,
  isEmail,
  readEnquiry,
  type EnquiryErrors,
} from "@/lib/enquiry";

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryErrors }
  | { status: "failed"; message: string; enquiry: string }
  | { status: "sent" };

export async function sendEnquiry(
  _previous: EnquiryState,
  form: FormData,
): Promise<EnquiryState> {
  // Hidden from people, so only automated submissions fill it in.
  if (form.get("website")) return { status: "sent" };

  // The earliest "today" anywhere, so no visitor's own date is refused.
  const today = new Date(Date.now() - 12 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const result = readEnquiry(form, today);
  if (!result.ok) return { status: "invalid", errors: result.errors };

  const email = enquiryEmail(result.enquiry);
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL || site.contact.email;
  if (!apiKey || !to) {
    console.error(
      "Enquiry not sent: set RESEND_API_KEY in Vercel.",
    );
    return {
      status: "failed",
      message:
        "Your message was not sent, because this form isn't connected to our inbox yet. You can still reach us directly.",
      enquiry: email.text,
    };
  }

  try {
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
        ...email,
        ...(isEmail(result.enquiry.contact) && {
          reply_to: result.enquiry.contact,
        }),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}`);
    return { status: "sent" };
  } catch (error) {
    console.error("Enquiry not sent:", error);
    return {
      status: "failed",
      message:
        "Your message was not sent. Everything you wrote is still here, so please try again in a minute, or reach us directly.",
      enquiry: email.text,
    };
  }
}
