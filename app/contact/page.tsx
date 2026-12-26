import type { Metadata } from "next";
import Link from "next/link";
import { ContactSymbol } from "@/components/contact-symbol";
import { QuestionForm } from "@/components/question-form";
import { enquiryPath, phoneText, site, whatsappLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Talk to Us",
  description:
    "Ask Freyja Living a question about staying in North Goa, before you make any plans.",
  alternates: { canonical: "/contact" },
};

const { email, instagram } = site.contact;
const buttons = [
  ...(whatsappLink
    ? [
        {
          symbol: "whatsapp" as const,
          href: whatsappLink,
          label: "Message us on WhatsApp",
        },
      ]
    : []),
  ...(email
    ? [
        {
          symbol: "email" as const,
          href: `mailto:${email}`,
          label: "Send us an email",
        },
      ]
    : []),
  ...(instagram
    ? [
        {
          symbol: "instagram" as const,
          href: instagram,
          label: "Follow us on Instagram",
        },
      ]
    : []),
];

export default function ContactPage() {
  return (
    <section className="wrap contact page-end">
      <div>
        <h1>Would you like to talk about your stay first?</h1>
        <p className="lead">
          Ask us anything. You don’t need to have dates in mind, and asking
          doesn’t commit you to a stay.
        </p>
        {buttons.length > 0 && (
          <div className="contact-ways">
            <ul>
              {buttons.map(({ symbol, href, label }) => (
                <li key={symbol}>
                  <a
                    href={href}
                    className="button"
                    aria-label={label}
                    title={label}
                  >
                    <ContactSymbol name={symbol} />
                  </a>
                </li>
              ))}
            </ul>
            {/* Written out for anyone who'd like to copy them. */}
            <p>{[phoneText, email].filter(Boolean).join(" · ")}</p>
          </div>
        )}
        <p>
          Already know when you’d like to come?{" "}
          <Link href={enquiryPath}>Tell us about your stay</Link> instead.
        </p>
      </div>
      <QuestionForm />
    </section>
  );
}
