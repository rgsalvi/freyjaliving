import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { Photo } from "@/components/photo";
import {
  ensoVilla,
  homes,
  lowestRate,
  marigold,
  rupees,
} from "@/content/homes";

export const metadata: Metadata = {
  title: "Our Homes",
  description: `Two women-only workcation homes by Freyja Living in Siolim, Goa: Marigold, an apartment opening ${marigold.opening.when}, and Enso Villa, opening ${ensoVilla.opening.when}.`,
  alternates: { canonical: "/homes" },
};

export default function HomesPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>Two homes in Siolim.</h1>
        <p className="lead">
          Marigold, an apartment, opens first. Enso Villa follows. The same
          breakfast and the same team behind both, with ample parking for bikes
          and a car.
        </p>
      </section>
      <section className="wrap home-cards">
        {homes.map((home, index) => (
          <article key={home.slug} className="home-card">
            <Photo
              name={home.photo}
              ratio="4 / 3"
              sizes="(min-width: 900px) 56vw, 100vw"
              caption={`A view of Goa, not ${home.name}`}
              priority={index === 0}
            />
            <div>
              <h2>
                <Link href={`/homes/${home.slug}`}>{home.name}</Link>
              </h2>
              <p className="home-status">
                {home.status === "opening-soon"
                  ? `Opening ${home.opening.date}`
                  : "Open for stays"}
              </p>
              <p>{home.summary}</p>
              <p>From {rupees(lowestRate(home))} a night, plus GST.</p>
              <Link href={`/homes/${home.slug}`} className="button">
                See {home.name}
              </Link>
            </div>
          </article>
        ))}
      </section>
      <Closing />
    </>
  );
}
