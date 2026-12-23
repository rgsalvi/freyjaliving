import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { DateStrip } from "@/components/date-strip";
import { Photo } from "@/components/photo";
import { StayExplorer } from "@/components/stay-explorer";
import { minimumNights, type Home } from "@/content/homes";
import { checkIn, checkOut } from "@/content/policies";

export function homeMetadata(home: Home): Metadata {
  return {
    title: {
      absolute: `${home.title} | Women-only Workcation Home in Goa | Freyja Living`,
    },
    description: `${home.intro} In Siolim, Goa. Opening ${home.opening.month}.`,
    alternates: { canonical: `/homes/${home.slug}` },
  };
}

export function HomePage({ home }: { home: Home }) {
  return (
    <>
      <section className="page-hero wrap">
        <div>
          <h1>{home.title}</h1>
          <p className="lead">{home.intro}</p>
          <p>
            {home.status === "opening-soon" &&
              `Opening in ${home.opening.month}. `}
            Photographs of every room will appear here as soon as they’re ready.
          </p>
        </div>
        <Photo
          name={home.photo}
          ratio="1 / 1"
          shape="sweep-left"
          sizes="(min-width: 900px) 44vw, 100vw"
          caption="Goa, not the home itself"
          priority
        />
      </section>

      <section className="wrap">
        <DateStrip home={home} />
      </section>

      <section className="wrap split-list">
        <div className="split-list-head">
          <h2>What’s in {home.name}</h2>
          {home.status === "opening-soon" && (
            <p>As planned for {home.opening.month}.</p>
          )}
        </div>
        <dl className="ruled-list">
          {home.spaces.map((space) => (
            <div key={space.name}>
              <dt>{space.name}</dt>
              <dd>{space.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      {home.hasStayMap ? (
        <section className="ways wrap">
          <div className="section-head">
            <h2>A bed, a room, or a home to yourself.</h2>
            <p>
              Choose a way to stay and see exactly what would be yours, and what
              you’d share.
            </p>
          </div>
          <StayExplorer />
        </section>
      ) : (
        <section className="wrap split-list">
          <div className="split-list-head">
            <h2>A bed, a room, or a home to yourself.</h2>
          </div>
          <dl className="ruled-list">
            {home.stayOptions.map((option) => (
              <div key={option.type}>
                <dt>{option.name}</dt>
                <dd>
                  {option.summary} {option.detail} {option.basis}.
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>The neighbourhood</h2>
            <p>
              Siolim is a village in North Goa, near the Chapora river, with old
              houses, big trees and small roads. People live ordinary lives
              here, which is what we like about it.
            </p>
            <p>
              We’ll share the shops, cafés and everyday places we use ourselves
              before you arrive. You’ll get the exact address once your stay is
              confirmed.
            </p>
          </div>
          <Photo
            name={home.photo === "palmRoad" ? "goanHouse" : "palmRoad"}
            ratio="4 / 5"
            sizes="(min-width: 900px) 42vw, 100vw"
            caption="Goa, not the home itself"
          />
        </div>
      </section>

      <section className="wrap split-list">
        <div className="split-list-head">
          <h2>Before you decide</h2>
        </div>
        <dl className="ruled-list">
          <div>
            <dt>Steps, parking and access</dt>
            <dd>
              {home.access} If you need to know something now,{" "}
              <Link href="/contact">ask us</Link>.
            </dd>
          </div>
          <div>
            <dt>Length of stay</dt>
            <dd>
              Stays are {minimumNights} nights or longer. Check-in is from{" "}
              {checkIn} and check-out is by {checkOut}.
            </dd>
          </div>
          <div>
            <dt>House rules</dt>
            <dd>
              Visitors, quiet hours, smoking and more are in our{" "}
              <Link href="/cancellation-and-house-rules#house-rules">
                house rules
              </Link>
              .
            </dd>
          </div>
          <div>
            <dt>Rates</dt>
            <dd>You’ll see weekly and monthly rates here before bookings open.</dd>
          </div>
          <div>
            <dt>Services</dt>
            <dd>
              Housekeeping, laundry, linen, breakfast and support are the same
              in both homes. Read about them in{" "}
              <Link href="/living-with-us">Living with us</Link>.
            </dd>
          </div>
        </dl>
      </section>

      <Closing />
    </>
  );
}
