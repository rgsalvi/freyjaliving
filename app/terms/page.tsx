import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Booking Terms",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Booking terms</h1>
      <p className="lead">
        We aren’t taking bookings or payments yet, so there are no booking terms
        to agree to.
      </p>
      <p>
        We’ll publish them here before bookings open, and you’ll be able to read
        them in full before you pay for anything. Until then, sending us a form
        is an enquiry. It doesn’t reserve a space or commit you to a stay.
      </p>
      <p>
        When bookings open, you’ll pay the full amount when you book. Refunds,
        changes of date and the rules for every stay are in{" "}
        <Link href="/cancellation-and-house-rules">
          Cancellation and house rules
        </Link>
        .
      </p>
      <p>
        <Link href="/contact">Ask us a question</Link>
      </p>
    </article>
  );
}
