import type { Metadata } from "next";
import Link from "next/link";
import {
  cancellationTerms,
  drugsPolicy,
  houseRules,
  type HouseRule,
} from "@/content/policies";

export const metadata: Metadata = {
  title: "Cancellation and House Rules",
  description:
    "Refunds, check-in, visitors, quiet hours and the other house rules at Freyja Living in Siolim, Goa.",
  alternates: { canonical: "/cancellation-and-house-rules" },
};

function LinkedText({ text, link }: Required<Pick<HouseRule, "text" | "link">>) {
  const [before, after] = text.split(link.words);
  return (
    <>
      {before}
      <Link href={link.href}>{link.words}</Link>
      {after}
    </>
  );
}

export default function RulesPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>Cancellation and house rules</h1>
        <p className="lead">
          Freyja is women-only. That applies to every guest in every booking,
          including a whole home.
        </p>
      </section>

      <section id="cancellation" className="wrap split-list rules-first">
        <div className="split-list-head">
          <h2>If you cancel</h2>
          <p>
            You pay in full when you book. Your refund depends on how long there
            is until your stay begins.
          </p>
        </div>
        <dl className="ruled-list">
          {cancellationTerms.map(({ when, refund }) => (
            <div key={when}>
              <dt>{when}</dt>
              <dd className="refund">{refund}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="drugs" className="wrap">
        <div className="zero-tolerance">
          <h2>{drugsPolicy.title}</h2>
          <p>{drugsPolicy.text}</p>
        </div>
      </section>

      <section id="house-rules" className="wrap split-list">
        <div className="split-list-head">
          <h2>House rules</h2>
          <p>
            Freyja is a home first. These few things help everyone who shares it
            to work, rest and feel at ease.
          </p>
          <p>
            If you’re unsure about any of them, <Link href="/contact">ask us</Link>.
          </p>
        </div>
        <dl className="ruled-list">
          {houseRules.map(({ title, text, link }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{link ? <LinkedText text={text} link={link} /> : text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
