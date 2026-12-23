import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cancellation and House Rules",
  robots: { index: false },
};

export default function RulesPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Cancellation and house rules</h1>
      <p className="lead">
        We’re still writing these. They’ll be here before bookings open.
      </p>
      <h2>What we can tell you now</h2>
      <p>
        Freyja is women-only. That applies to every guest in every booking,
        including the whole apartment.
      </p>
      <h2>What will be here</h2>
      <p>
        Changes, cancellations and refunds. Check-in and check-out times. The ID
        we need to see. Quiet hours, visitors and places to take calls. How to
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
