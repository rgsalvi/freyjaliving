import type { Metadata } from "next";
import Link from "next/link";
import { minimumNights } from "@/content/homes";

export const metadata: Metadata = {
  title: "Booking Terms",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Booking terms</h1>
      <p className="lead">
        Sending us a form is an enquiry. It doesn’t reserve a space or commit
        you to a stay, and there’s nothing to pay.
      </p>
      <p>
        Stays are {minimumNights} nights or longer, and every guest is a woman.
      </p>
      <p>
        You pay the full amount when you book. Refunds, changes of date and the
        rules for every stay are in{" "}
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
