import type { Metadata } from "next";
import Link from "next/link";
import { QuestionForm } from "@/components/question-form";
import { instagramName } from "@/content/sharing";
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
    ? [{ href: whatsappLink, label: `WhatsApp ${phoneText}` }]
    : []),
  ...(email ? [{ href: `mailto:${email}`, label: email }] : []),
  ...(instagram
    ? [{ href: instagram, label: `Instagram ${instagramName}` }]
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
          <ul className="contact-buttons">
            {buttons.map(({ href, label }) => (
              <li key={href}>
                <a href={href} className="button">
                  {label}
                </a>
              </li>
            ))}
          </ul>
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
