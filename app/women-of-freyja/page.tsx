import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Photo } from "@/components/photo";
import { Portrait } from "@/components/portrait";
import { partners, reviews, team, type Woman } from "@/content/women";

export const metadata: Metadata = {
  title: "Women of Freyja",
  description:
    "Meet the women who run Freyja Living in Siolim, Goa, from the first cup of tea in the morning to the lights at night.",
  alternates: { canonical: "/women-of-freyja" },
};

function Women({ women }: { women: Woman[] }) {
  return (
    <ul className="women wrap">
      {women.map((woman) => (
        <li key={woman.name}>
          <Portrait woman={woman} sizes="(min-width: 900px) 42vw, 100vw" />
          <h3>{woman.name}</h3>
          <p className="woman-role">{woman.role}</p>
          <p className="lead">{woman.line}</p>
          {woman.note && <p className="woman-note">{woman.note}</p>}
        </li>
      ))}
    </ul>
  );
}

export default function WomenOfFreyjaPage() {
  return (
    <>
      <section className="page-hero wrap">
        <div>
          <h1>Women of Freyja</h1>
          <p className="lead">
            It takes good people to make a house feel like home. These are ours,
            and we love them.
          </p>
        </div>
        <Photo
          name="pranjalAndQueen"
          ratio="5 / 4"
          sizes="(min-width: 900px) 44vw, 100vw"
          priority
        />
      </section>

      <section aria-labelledby="team">
        <h2 id="team" className="women-heading wrap">
          The team looking after you
        </h2>
        <Women women={team} />
      </section>

      {partners.length > 0 && (
        <section aria-labelledby="partners">
          <h2 id="partners" className="women-heading wrap">
            The women we work with
          </h2>
          <Women women={partners} />
        </section>
      )}

      {reviews.length > 0 && (
        <section className="chapter-band" aria-labelledby="guests">
          <div className="wrap reviews">
            <h2 id="guests">The women who’ve stayed</h2>
            <ul>
              {reviews.map((review) => (
                <li key={review.quote}>
                  <figure>
                    <blockquote>
                      <p className="lead">{review.quote}</p>
                    </blockquote>
                    <figcaption>
                      {review.name}. {review.stay}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Closing />
    </>
  );
}
