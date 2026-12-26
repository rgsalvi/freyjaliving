"use server";

import { sendEmail } from "@/lib/email";
import {
  earliestToday,
  enquiryEmail,
  isEmail,
  readEnquiry,
  writtenText,
  type EnquiryErrors,
} from "@/lib/enquiry";
import { isAutomated } from "@/lib/human";
import { inbox } from "@/lib/inbox";

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryErrors }
  | { status: "failed"; message: string; enquiry: string }
  | { status: "sent" };

export async function sendEnquiry(
  _previous: EnquiryState,
  form: FormData,
): Promise<EnquiryState> {
  const today = earliestToday();
  // The "website" field is hidden from people, so only automated forms fill it in.
  // A person could still end up here, so say that it wasn't sent.
  if (form.get("website") || (await isAutomated())) {
    return {
      status: "failed",
      message:
        "Your message was not sent, because our spam check stopped it. If you’re a person, we’re sorry. Everything you wrote is still here, and you can send it to us directly.",
      enquiry: writtenText(form, today),
    };
  }

  const result = readEnquiry(form, today);
  if (!result.ok) return { status: "invalid", errors: result.errors };

  const email = enquiryEmail(result.enquiry);
  const to = process.env.ENQUIRY_TO_EMAIL || inbox;
  if (!process.env.RESEND_API_KEY) {
    console.error("Enquiry not sent: set RESEND_API_KEY in Vercel.");
    return {
      status: "failed",
      message:
        "Your message was not sent, because this form isn't connected to our inbox yet. You can still reach us directly.",
      enquiry: email.text,
    };
  }

  try {
    await sendEmail({
      to,
      ...email,
      replyTo: isEmail(result.enquiry.contact)
        ? result.enquiry.contact
        : undefined,
    });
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
