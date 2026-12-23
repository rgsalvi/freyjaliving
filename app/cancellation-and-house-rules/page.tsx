import type { Metadata } from "next";
import Link from "next/link";
import { cancellationTerms, checkIn, checkOut } from "@/content/policies";

export const metadata: Metadata = {
  title: "Cancellation and House Rules",
  robots: { index: false },
};

export default function RulesPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Cancellation and house rules</h1>
      <p className="lead">
        You pay in full when you book. If you cancel, your refund depends on how
        long there is until your stay begins.
      </p>
      <h2>If you cancel</h2>
      <ul>
        {cancellationTerms.map(({ when, refund }) => (
          <li key={when}>
            <strong>{when}:</strong> {refund}.
          </li>
        ))}
      </ul>
      <h2>Arriving and leaving</h2>
      <p>
        Check-in is from {checkIn} and check-out is by {checkOut}.
      </p>
      <h2>Who can stay</h2>
      <p>
        Freyja is women-only. That applies to every guest in every booking,
        including a whole home.
      </p>
      <h2>What we’re still writing</h2>
      <p>
        These will be here before bookings open: changing your dates, the ID
        we need to see, quiet hours, visitors, places to take calls, and how to
        extend a stay.
      </p>
      <p>
        If one of these would decide things for you,{" "}
        <Link href="/contact">ask us</Link> and we’ll tell you where we’ve got
        to.
      </p>
    </article>
  );
}
