import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Freyja Living does with the details you send us.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Privacy</h1>
      <p className="lead">
        This notice describes what this website does today. We’ll extend it
        before we start taking bookings.
      </p>
      <h2>What we ask for</h2>
      <p>
        If you send us a form, we receive your name, your email address or phone
        number, and whatever you write. If you tell us about a stay, we also
        receive your dates, the number of women and the space you’d like.
      </p>
      <p>
        Please don’t send identity documents or payment details through these
        forms. We don’t need them to answer you.
      </p>
      <h2>What we do with it</h2>
      <p>
        We use it to reply to you and to plan the stay you asked about. The form
        reaches us as an email, sent by a delivery service called Resend. This
        website doesn’t keep its own copy. If you write to us on WhatsApp,
        WhatsApp’s own privacy terms apply as well.
      </p>
      <h2>Cookies and tracking</h2>
      <p>
        This website doesn’t set advertising or analytics cookies. Our hosting
        provider, Vercel, processes technical information such as your IP
        address in order to deliver the pages and keep them secure.
      </p>
      <h2>Your details, your choice</h2>
      <p>
        You can ask us to show you, correct or delete what you’ve sent.{" "}
        <Link href="/contact">Write to us</Link> and we’ll take care of it.
      </p>
    </article>
  );
}
