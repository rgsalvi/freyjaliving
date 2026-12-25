import type { Metadata } from "next";
import Link from "next/link";
import { CabFares } from "@/components/cab-fares";
import { Closing } from "@/components/closing";
import { MilestoneGift } from "@/components/milestone-gift";
import { Photo } from "@/components/photo";
import { pilots } from "@/content/pilots";

export const metadata: Metadata = {
  title: "Living With Us",
  description:
    "What a stay with Freyja is like: dedicated work areas, reliable internet and power, daily housekeeping, breakfast every morning, a place to get ready and support when you need it.",
  alternates: { canonical: "/living-with-us" },
};

export default function LivingPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>Room for your work. Room for yourself.</h1>
        <p className="lead">
          This is what everyday life looks like in our homes.
        </p>
        <nav className="page-nav" aria-label="On this page">
          <a href="#work">Work</a>
          <a href="#rituals">The little rituals</a>
          <a href="#your-corner">Getting ready</a>
          <a href="#support">Support</a>
          <a href="#explore">Getting around</a>
          <a href="#cab-fares">Cab fares</a>
        </nav>
      </section>

      <section id="work" className="chapter chapter-photo-left wrap">
        <Photo
          name="workingAtTable"
          ratio="4 / 5"
          sizes="(min-width: 900px) 42vw, 100vw"
          priority
        />
        <div>
          <h2>Good work deserves a good place to happen.</h2>
          <p>
            Both our homes have dedicated work areas, with charging docks for
            your devices and good lamps for the evenings. At Marigold, there’s a
            long work table by the balcony in the master bedroom, and guests in
            the standard bedroom have dedicated access to two work desks in the
            living area. At Enso Villa, there’s a desk for every guest.
          </p>
          <p>
            The Wi-Fi is fast, and there’s a second connection standing by. If
            one drops, the other takes over. When the power goes, as it
            sometimes does in Goa, the backup runs the whole home except the air
            conditioning and refrigerators. The Wi-Fi and every power socket
            keep working.
          </p>
          <p>
            A concierge is there through the day, so a missing cable or a parcel
            at the gate doesn’t become your afternoon. And if it’s your laptop
            having the bad day, our IT support is on a call or nearby, Monday to
            Saturday, 10am to 6pm.
          </p>
        </div>
      </section>

      <section id="rituals" className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>Let us take care of the little things.</h2>
            <p>
              Your first cup of tea. Already taken care of. A chef is here every
              morning, breakfast is included, and the kitchen is kept in order
              around you.
            </p>
            <ul className="plain-list">
              <li>Breakfast every morning</li>
              <li>Housekeeping every day</li>
              <li>Washing done every week (dry cleaning isn’t included)</li>
              <li>300-thread-count linen</li>
              <li>A serviced kitchen</li>
            </ul>
            <p>
              If you’d like the chef to make other meals,{" "}
              <Link href="/contact">ask us</Link>.
            </p>
          </div>
          <Photo
            name="glassOfChai"
            ratio="1 / 1"
            sizes="(min-width: 900px) 42vw, 100vw"
          />
        </div>
      </section>

      <section id="your-corner" className="corner wrap">
        <h2>Your own little corner.</h2>
        <div className="corner-columns">
          <div>
            <h3>What’s yours</h3>
            <p>
              Your own bed, and a place to work. We’ll have a bathrobe ready for
              you too.
            </p>
          </div>
          <div>
            <h3>What’s shared</h3>
            <p>
              The kitchen, and a living room for everyone, whether you want a
              chat, a book or a quiet hour. At Enso Villa, each floor has its
              own. Bathrooms differ between our homes, so{" "}
              <Link href="/homes">each home’s page</Link> describes its own.
            </p>
          </div>
        </div>
      </section>

      <section id="support" className="chapter chapter-photo-left wrap">
        <Photo
          name="friendsInField"
          ratio="1 / 1"
          sizes="(min-width: 900px) 42vw, 100vw"
        />
        <div>
          <h2>Look after your day. We’ll be here when you need us.</h2>
          <p>
            Every guest is a woman, whichever way she stays. So is the team who
            work in our homes.
          </p>
          <ul className="plain-list">
            <li>A concierge during the day</li>
            <li>An SOS contact all night, every night</li>
            <li>Video doorbells</li>
            <li>Police-verified drivers, when you’d like a car</li>
          </ul>
          <p>
            Under the weather? We’re on call with a doctor, nurse and hot soup.
            On us. Always.
          </p>
          <p>
            We’ll give you the contact details privately when you check in, and
            explain who answers and what they can help with.
          </p>
        </div>
      </section>

      <section id="explore" className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>The freedom to go where you want.</h2>
            {pilots.show && (
              <p>
                From {pilots.starts}, our{" "}
                <Link href="/the-freyja-way#pilots">women bike pilots</Link>{" "}
                will take you around between 7am and 7pm. The rides will be
                free, and only for Freyja guests. We’re starting with two bikes,
                so tell us when you’d like to go and we’ll do our best to fit
                you in.
              </p>
            )}
            <p>
              Dinner ran late? One of our trusted taxi drivers will drive you
              home. Call us when you need one. Advance notice would be great to
              make your ride smoother.
            </p>
            <p>
              There are low-speed e-bikes for the quiet roads nearby, with a
              helmet for every ride. They’re free to use while you stay. For a
              day further away, we can arrange a car and a driver.
            </p>
            <p>
              Always wear a helmet, and never ride after drinking. A car and
              driver cost extra, and <a href="#cab-fares">here are the fares</a>
              .
            </p>
            <p>
              Coming on your own wheels? Both homes have ample parking for bikes
              and a car.
            </p>
            <Link href="/faq#getting-around" className="text-link">
              More about getting around
            </Link>
          </div>
          <Photo
            name="calanguteDrive"
            ratio="4 / 5"
            sizes="(min-width: 900px) 42vw, 100vw"
          />
        </div>
      </section>

      <CabFares />

      <MilestoneGift />
      <Closing />
    </>
  );
}
