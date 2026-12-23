import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { Photo } from "@/components/photo";
import chariot from "@/public/brand/chariot.png";

export const metadata: Metadata = {
  title: "The Freyja Way",
  description:
    "Why Freyja exists: a home for working women where serious work, femininity, independence and time of your own belong together.",
  alternates: { canonical: "/the-freyja-way" },
};

export default function FreyjaWayPage() {
  return (
    <>
      <section className="page-hero wrap">
        <div>
          <h1>You don’t have to choose.</h1>
          <p className="lead">
            You can be serious about your work and still want a slow morning.
            You can love your independence and still enjoy being looked after.
            We built Freyja for women who already know this, and would like a
            home that knows it too.
          </p>
        </div>
        <Photo
          name="callByTheWindow"
          ratio="4 / 5"
          shape="sweep-left"
          sizes="(min-width: 900px) 44vw, 100vw"
          priority
        />
      </section>

      <section className="chapter chapter-photo-left wrap">
        <Photo
          name="callAtWork"
          ratio="4 / 5"
          sizes="(min-width: 900px) 42vw, 100vw"
        />
        <div>
          <h2>Your work, on your terms.</h2>
          <p>
            Your work comes with you because it matters to you. So there’s a
            desk that’s yours for the whole stay, internet with a second line
            behind it, and power that keeps you working when the street goes
            dark.
          </p>
          <p>
            If something gets in the way of your day, there’s someone to ask.
            You keep your mind on what you came to do.
          </p>
        </div>
      </section>

      <section className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>The joy of being looked after.</h2>
            <p>
              Fresh linen. A desk that nobody else is waiting for. Morning tea
              and breakfast, made for you. Rooms that are tidied every day, and
              washing that comes back clean every week.
            </p>
            <p>
              None of it is grand. It’s the kind of care that gives you back an
              hour, and changes how the rest of the day feels.
            </p>
          </div>
          <Photo
            name="coffeeTray"
            ratio="4 / 5"
            sizes="(min-width: 900px) 42vw, 100vw"
          />
        </div>
      </section>

      <section className="chapter chapter-photo-left wrap">
        <Photo
          name="womanOnBridge"
          ratio="1 / 1"
          sizes="(min-width: 900px) 42vw, 100vw"
        />
        <div>
          <h2>The freedom to be yourself.</h2>
          <p>
            Go out. Stay in. Talk to whoever is in the living room, or walk past
            with a wave. Keep your own hours, and come back to a place designed
            with women in mind.
          </p>
          <p>
            You’ll find good company here when you want it. You won’t find a
            schedule.
          </p>
        </div>
      </section>

      <section id="pilots" className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>See Goa with a woman who knows it.</h2>
            <p className="lead">
              The best way to know a place is to go with someone who lives
              there.
            </p>
          </div>
          <div>
            <p>
              Our bike pilots are local women who know these roads, the quiet
              turnings and the places worth stopping for. You don’t need to ride
              or drive. From 7am to 7pm, you can hop on behind one of them, and
              the ride is free.
            </p>
            <p>
              They ride only for Freyja guests, and they’re on our team, with a
              salary. Women taking women where they want to go is our own small
              version of Freyja’s chariot.
            </p>
            <Link href="/living-with-us#explore" className="text-link">
              How the rides work
            </Link>
          </div>
        </div>
      </section>

      <section className="chariot">
        <div className="wrap chariot-grid">
          <Image
            src={chariot}
            alt="The Freyja Living artwork: Freyja riding in a chariot drawn by two cats"
            unoptimized
          />
          <div>
            <h2>About the chariot</h2>
            <p className="lead">
              Freyja is a Norse goddess, often pictured travelling in a chariot
              drawn by two cats. We loved that image: a woman going where she
              likes, in her own way, in very good company.
            </p>
            <p>
              She gave us our name. The rest is about you, and wherever you’re
              headed next.
            </p>
            <div className="actions">
              <Link href="/homes" className="button">
                See our homes
              </Link>
              <Link href="/living-with-us" className="text-link">
                Living with us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Closing />
    </>
  );
}
