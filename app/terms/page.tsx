import type { Metadata } from "next";
import Link from "next/link";
import { holdMinutes } from "@/content/booking";
import { minimumNights } from "@/content/homes";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Booking Terms",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Booking terms</h1>
      {site.status === "booking" ? (
        <>
          <p className="lead">
            Your booking is confirmed once your payment goes through and you see
            your booking reference.
          </p>
          <p>
            We hold your space for {holdMinutes} minutes while you pay. If your
            payment reaches us later and the space has gone, we refund all of
            it.
          </p>
          <p>
            Prices are for the whole space, for each night. GST is added and
            shown before you pay.
          </p>
        </>
      ) : (
        <p className="lead">
          Sending us a form is an enquiry. It doesn’t reserve a space or commit
          you to a stay, and there’s nothing to pay.
          {site.status === "testing" &&
            " Our booking page is a test for now, so it doesn’t charge you or reserve a stay either."}
        </p>
      )}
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
