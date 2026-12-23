import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { MilestoneGift } from "@/components/milestone-gift";
import { Photo } from "@/components/photo";

export const metadata: Metadata = {
  title: "Living With Us",
  description:
    "What a stay with Freyja is like: a desk of your own, reliable internet and power, daily housekeeping, morning tea, a place to get ready and support when you need it.",
  alternates: { canonical: "/living-with-us" },
};

export default function LivingPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>Room for your work. Room for yourself.</h1>
        <p className="lead">
          This is the everyday life we’re preparing in Siolim. We’ll confirm
          hours, limits and any extra charges here before bookings open.
        </p>
        <nav className="page-nav" aria-label="On this page">
          <a href="#work">Work</a>
          <a href="#rituals">The little rituals</a>
          <a href="#your-corner">Getting ready</a>
          <a href="#support">Support</a>
          <a href="#explore">Getting around</a>
        </nav>
      </section>

      <section id="work" className="chapter chapter-photo-left wrap">
        <Photo
          name="videoCall"
          ratio="4 / 5"
          sizes="(min-width: 900px) 42vw, 100vw"
          priority
        />
        <div>
          <h2>Good work deserves a good place to happen.</h2>
          <p>
            Every guest has her own desk and a proper chair, for the whole of
            her stay. You can leave your notebook open and find it where you
            left it.
          </p>
          <p>
            The Wi-Fi is fast, and there’s a second connection standing by. If
            one drops, the other takes over. When the power goes, as it
            sometimes does in Goa, the backup covers the home.
          </p>
          <p>
            A concierge is there through the day, so a missing cable or a parcel
            at the gate doesn’t become your afternoon.
          </p>
        </div>
      </section>

      <section id="rituals" className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>Let us take care of the little things.</h2>
            <p>
              Your first cup of tea. Already taken care of. A morning chef is
              there on request, and the kitchen is kept in order around you.
            </p>
            <ul className="plain-list">
              <li>Housekeeping every day</li>
              <li>Washing done every week (dry cleaning isn’t included)</li>
              <li>300-thread-count linen</li>
              <li>A serviced kitchen</li>
            </ul>
            <p>
              Meals aren’t part of every stay. We’ll set out what the chef can
              make, and what it costs, before you book.
            </p>
          </div>
          <Photo
            name="morningMug"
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
              A vanity station with your own mirror, your own basin and
              somewhere to leave your things. There are four in the apartment,
              one for each woman, so nobody is waiting for you to finish. We’ll
              have a bathrobe ready for you too.
            </p>
          </div>
          <div>
            <h3>What’s shared</h3>
            <p>
              Two WCs and two rain showers, each in its own enclosed space with
              a lock. The living room is for everyone too, whether you want a
              chat, a book or a quiet hour.
            </p>
          </div>
        </div>
      </section>

      <section id="support" className="chapter chapter-photo-left wrap">
        <Photo
          name="conversation"
          ratio="4 / 5"
          sizes="(min-width: 900px) 42vw, 100vw"
        />
        <div>
          <h2>Look after your day. We’ll be here when you need us.</h2>
          <p>
            Every guest is a woman, whichever way she stays. So is the team who
            work in the home.
          </p>
          <ul className="plain-list">
            <li>A concierge during the day</li>
            <li>An SOS contact at night</li>
            <li>Video doorbells</li>
            <li>Police-verified drivers, when you’d like a car</li>
          </ul>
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
            <p>
              We’re planning low-speed e-bikes for the quiet roads nearby, with
              a helmet for every ride. For an evening out, or a day further
              away, we can arrange a car and a driver.
            </p>
            <p>
              We’ll publish prices, availability and the rules for riding once
              the bikes have arrived and been checked.
            </p>
            <Link href="/faq#inclusions" className="text-link">
              More about getting around
            </Link>
          </div>
          <Photo
            name="palmRoad"
            ratio="4 / 5"
            sizes="(min-width: 900px) 42vw, 100vw"
            caption="A palm-lined road in Goa"
          />
        </div>
      </section>

      <MilestoneGift />
      <Closing />
    </>
  );
}
