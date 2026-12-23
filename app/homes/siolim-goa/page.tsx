import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { DateStrip } from "@/components/date-strip";
import { Photo } from "@/components/photo";
import { StayExplorer } from "@/components/stay-explorer";
import { minimumNights, opening } from "@/content/homes";

export const metadata: Metadata = {
  title: { absolute: "Freyja Living Siolim | Women-only Workcation Home in Goa" },
  description:
    `A ground-floor, two-bedroom serviced apartment for working women in Siolim, Goa. Stay in a bed, a room or the whole apartment. Opening ${opening.month}.`,
  alternates: { canonical: "/homes/siolim-goa" },
};

export default function SiolimPage() {
  return (
    <>
      <section className="page-hero wrap">
        <div>
          <h1>Siolim, Goa</h1>
          <p className="lead">
            A ground-floor apartment for up to four women, with room to work,
            room to unwind and a team looking after the details.
          </p>
          <p>
            We’re opening in {opening.month}. Photographs of every room will appear
            here as soon as they’re finished, and not before.
          </p>
        </div>
        <Photo
          name="goanHouse"
          ratio="1 / 1"
          shape="sweep-left"
          sizes="(min-width: 900px) 44vw, 100vw"
          caption="Goa, not the home itself"
          priority
        />
      </section>

      <section className="wrap">
        <DateStrip />
      </section>

      <section className="wrap split-list">
        <div className="split-list-head">
          <h2>What’s in the apartment</h2>
          <p>As planned for our opening in {opening.month}.</p>
        </div>
        <dl className="ruled-list">
          <div>
            <dt>Two bedrooms</dt>
            <dd>
              Each has two single beds. Take one bed, or keep the whole room to
              yourself.
            </dd>
          </div>
          <div>
            <dt>Four vanity stations</dt>
            <dd>
              A mirror, a basin and a little space just for you, even when the
              apartment is full.
            </dd>
          </div>
          <div>
            <dt>Two showers and two WCs</dt>
            <dd>
              Each one is separately enclosed and locks from the inside. The
              showers are rain showers. Both bedrooms share this area equally,
              so it isn’t an ensuite.
            </dd>
          </div>
          <div>
            <dt>Four desks</dt>
            <dd>One for each woman, with Wi-Fi and sockets that keep working in a power cut.</dd>
          </div>
          <div>
            <dt>A living room and serviced kitchen</dt>
            <dd>
              For reading, talking or doing very little. Unless you’ve taken the
              whole apartment, you share these with the other guests.
            </dd>
          </div>
        </dl>
      </section>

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
            name="palmRoad"
            ratio="4 / 5"
            sizes="(min-width: 900px) 42vw, 100vw"
            caption="A palm-lined road in Goa"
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
              The apartment is on the ground floor. We’ll publish measurements
              for steps, doorways, parking and the bathrooms before we open. If
              you need to know something now, <Link href="/contact">ask us</Link>.
            </dd>
          </div>
          <div>
            <dt>Length of stay</dt>
            <dd>
              Stays are {minimumNights} nights or longer.
            </dd>
          </div>
          <div>
            <dt>Rates</dt>
            <dd>
              You’ll see weekly and monthly rates here before bookings open,
              each marked as per bed, per room or per apartment.
            </dd>
          </div>
          <div>
            <dt>Services</dt>
            <dd>
              Housekeeping, laundry, linen, breakfast and support are
              described in <Link href="/living-with-us">Living with us</Link>.
            </dd>
          </div>
        </dl>
      </section>

      <Closing />
    </>
  );
}
