import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { Photo } from "@/components/photo";
import { homes, opening } from "@/content/homes";

export const metadata: Metadata = {
  title: "Our Homes",
  description:
    `Women-only workcation homes by Freyja Living. Our first opens in Siolim, Goa, in ${opening.month}.`,
  alternates: { canonical: "/homes" },
};

export default function HomesPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>One home to begin with.</h1>
        <p className="lead">
          We’re starting in Siolim, and taking the time to do it properly.
        </p>
      </section>
      <section className="wrap home-cards">
        {homes.map((home) => (
          <article key={home.slug} className="home-card">
            <Photo
              name="goanHouse"
              ratio="4 / 3"
              sizes="(min-width: 900px) 56vw, 100vw"
              caption="Goa. Photographs of the home itself will follow once it’s ready."
              priority
            />
            <div>
              <h2>
                <Link href={`/homes/${home.slug}`}>{home.place}</Link>
              </h2>
              <p className="home-status">
                {home.status === "opening-soon"
                  ? `Opening ${opening.month}`
                  : "Open for stays"}
              </p>
              <p>{home.summary}</p>
              <p>
                Take{" "}
                {home.stayOptions
                  .map((option) => option.name.toLowerCase())
                  .join(", ")
                  .replace(/, ([^,]*)$/, " or $1")}
                .
              </p>
              <Link href={`/homes/${home.slug}`} className="button">
                See the {home.name} home
              </Link>
            </div>
          </article>
        ))}
      </section>
      <Closing />
    </>
  );
}
