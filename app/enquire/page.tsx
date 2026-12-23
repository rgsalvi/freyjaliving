import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StayForm, StayFormFromAddress } from "@/components/stay-form";
import { ensoVilla, marigold } from "@/content/homes";
import { enquiryPath } from "@/content/site";

export const metadata: Metadata = {
  title: "Register Your Interest",
  description:
    "Tell us when you would like to stay in Siolim, Goa, and whether you would prefer Marigold or Enso Villa.",
  alternates: { canonical: "/enquire" },
};

/** The enquiry form, while /book is showing a test of booking. */
export default function EnquirePage() {
  if (enquiryPath !== "/enquire") redirect(enquiryPath);
  return (
    <>
      <section className="page-intro wrap">
        <h1>Tell us about the stay you have in mind.</h1>
        <p className="lead">
          Marigold opens {marigold.opening.when} and Enso Villa{" "}
          {ensoVilla.opening.when}. Share your plans and we’ll reply about your
          dates. This is an enquiry, not a booking, so there’s nothing to pay.
        </p>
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
