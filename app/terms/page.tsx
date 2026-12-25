import type { Metadata } from "next";
import Link from "next/link";
import { holdMinutes } from "@/content/booking";
import { minimumNights } from "@/content/homes";
import { isBookingOpen, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Booking Terms",
  description:
    "The terms for booking a stay with Freyja Living in North Goa.",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Booking terms</h1>
      {isBookingOpen ? (
        <>
          {site.status === "testing" && (
            <p className="test-note">
              Booking is a test for now, so nothing is charged and no stay is
              reserved. These terms apply once booking opens.
            </p>
          )}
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
        If you’re unwell during your stay, we pay for our on-call nurse and
        doctor, and for the ride to hospital if you need one. You or your
        insurer pay for hospital care and any other treatment.
      </p>
      <p>
        <Link href="/contact">Ask us a question</Link>
      </p>
    </article>
  );
}
