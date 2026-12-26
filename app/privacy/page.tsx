import type { Metadata } from "next";
import Link from "next/link";
import { holdMinutes } from "@/content/booking";
import { hasGifts } from "@/content/sharing";
import { isBookingOpen, site } from "@/content/site";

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
        This is what we do with the details you send us through this website.
      </p>
      <h2>What we ask for</h2>
      <p>
        If you send us a form, we receive your name, your email address, phone
        number or both, and whatever you write. If you tell us about a stay, we also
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
        website doesn’t keep its own copy of these forms. To keep out spam, our
        hosting provider, Vercel, checks that each one comes from a person’s
        browser and not an automated program. If you write to us on WhatsApp,
        WhatsApp’s own privacy terms apply as well.
      </p>
      {site.status === "booking" && (
        <>
          <h2>When you book</h2>
          <p>
            We keep your name, email address, phone number, dates, the space you
            chose, what you paid and anything you wrote to us. They’re in our
            booking database, so that we can welcome you, answer you and keep
            the records the law asks for.
          </p>
          <p>
            Razorpay takes the payment and gives it back if there’s a refund.
            You give your card or bank details to Razorpay, not to us, and
            Razorpay’s own privacy policy applies. We never see or keep them.
          </p>
          <p>
            While you pay, one cookie remembers which space we’re holding for
            you. It lasts {holdMinutes} minutes.
          </p>
        </>
      )}
      {site.status === "testing" && (
        <>
          <h2>When you try a test booking</h2>
          <p>
            We keep the name, email address, phone number, dates, space and
            message you enter, and email you a sample confirmation. We use them
            to test booking, and we may get in touch about the dates you
            picked. We don’t ask for any payment details.
          </p>
          <p>
            One cookie remembers the space you chose while you finish. It lasts{" "}
            {holdMinutes} minutes.
          </p>
        </>
      )}
      {isBookingOpen && hasGifts && (
        <>
          <h2>When you pick a welcome gift</h2>
          <p>
            We keep your name, your Instagram name and the gift you picked with
            the booking, so that we can find your post and have the gift ready.
          </p>
        </>
      )}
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
