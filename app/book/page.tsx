import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StayForm, StayFormFromAddress } from "@/components/stay-form";
import { apartment, villa } from "@/content/homes";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: site.cta,
  description:
    "Tell us when you would like to stay in Siolim, Goa, and whether you would prefer the apartment or the villa.",
  alternates: { canonical: "/book" },
};

const intro = {
  "opening-soon": {
    title: "Tell us about the stay you have in mind.",
    text: `The apartment opens in ${apartment.opening.month} and the villa in ${villa.opening.month}. We aren’t taking bookings yet. Share your plans and we’ll be in touch when we have dates and rates. There’s nothing to pay.`,
  },
  "taking-requests": {
    title: "Tell us about the stay you have in mind.",
    text: "Send us your dates and we’ll reply to say what’s free and what it costs. Nothing is reserved until we’ve confirmed it with you.",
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
        <Suspense fallback={<StayForm />}>
          <StayFormFromAddress />
        </Suspense>
      </section>
    </>
  );
}
