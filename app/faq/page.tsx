import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { OpenAnswer } from "@/components/open-answer";
import { faqGroups } from "@/content/faqs";

export const metadata: Metadata = {
  title: "Questions Before You Stay",
  description:
    "Who can stay at Freyja Living, what you would share, how you would work, what is included and how long you can stay in Siolim, Goa.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>What would you like to know?</h1>
        <p className="lead">
          If your question isn’t here, <Link href="/contact">ask us</Link>. You
          can also read our{" "}
          <Link href="/cancellation-and-house-rules">
            cancellation terms and house rules
          </Link>{" "}
          in full.
        </p>
      </section>
      <div className="wrap faq">
        {faqGroups.map((group) => (
          <section key={group.id} id={group.id} className="faq-group">
            <h2>{group.title}</h2>
            <div>
              {group.faqs.map((faq) => (
                <details key={faq.question} id={faq.id}>
                  <summary>
                    <h3>{faq.question}</h3>
                  </summary>
                  {faq.answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
      <OpenAnswer />
      <Closing />
    </>
  );
}
