import { render, waysToReach } from "./email-design";
import { enquiryEmail, stayDetails, type Enquiry } from "./enquiry";

/** The email that brings an enquiry to Freyja. */
export function enquiryNotice(enquiry: Enquiry) {
  const { subject, text } = enquiryEmail(enquiry);
  const details = stayDetails(enquiry);
  const { html, images } = render({
    audience: "team",
    preview: enquiry.message ?? "No space has been reserved.",
    title: subject,
    parts: [
      ...(enquiry.message
        ? [
            {
              type: "quote",
              title: enquiry.kind === "stay" ? "Her message" : "Her question",
              text: enquiry.message,
            } as const,
          ]
        : []),
      ...waysToReach(enquiry),
      ...(details.length ? [{ type: "rows", rows: details } as const] : []),
      { type: "text", text: "This is an enquiry. No space has been reserved." },
    ],
  });
  return { subject, text, html, images };
}
