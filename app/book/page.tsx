import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingForm, BookingFormFromAddress } from "@/components/booking-form";
import { StayForm, StayFormFromAddress } from "@/components/stay-form";
import { ensoVilla, marigold, minimumNights } from "@/content/homes";
import { site } from "@/content/site";

const isBooking = site.status === "booking";

export const metadata: Metadata = {
  title: site.cta,
  description: isBooking
    ? "Book a bed, a room or a whole home for your workcation in Siolim, Goa, at Marigold or Enso Villa."
    : "Tell us when you would like to stay in Siolim, Goa, and whether you would prefer Marigold or Enso Villa.",
  alternates: { canonical: "/book" },
};

const intro = {
  "opening-soon": {
    title: "Tell us about the stay you have in mind.",
    text: `Marigold opens ${marigold.opening.when} and Enso Villa ${ensoVilla.opening.when}. Share your plans and we’ll reply about your dates. This is an enquiry, not a booking, so there’s nothing to pay.`,
  },
  "taking-requests": {
    title: "Tell us about the stay you have in mind.",
    text: "Send us your dates and we’ll reply to say what’s free and what it costs. Nothing is reserved until we’ve confirmed it with you.",
  },
  booking: {
    title: "Book your stay.",
    text: `Choose your dates to see what’s free. Stays are ${minimumNights} nights or longer, and you’ll see the full price, with GST, before you pay.`,
  },
}[site.status];

export default function BookPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>{intro.title}</h1>
        <p className="lead">{intro.text}</p>
        <p>
          Would you like to talk first?{" "}
          <Link href="/contact">Ask us a question</Link>.
        </p>
      </section>
      <section className="wrap page-end">
        {isBooking ? (
          <Suspense fallback={<BookingForm />}>
            <BookingFormFromAddress />
          </Suspense>
        ) : (
          <Suspense fallback={<StayForm />}>
            <StayFormFromAddress />
          </Suspense>
        )}
      </section>
    </>
  );
}
