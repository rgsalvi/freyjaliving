import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Chairs } from "@/components/chairs";
import { Closing } from "@/components/closing";
import { Photo } from "@/components/photo";
import { Pilots } from "@/components/pilots";
import { pilots } from "@/content/pilots";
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
          {pilots.show && (
            <a href="#pilots" className="text-link">
              See Goa with our bike pilots
            </a>
          )}
        </div>
        <Photo
          name="callByTheWindow"
          ratio="4 / 5"
          shape="sweep-left"
          sizes="(min-width: 900px) 44vw, 100vw"
          priority
        />
      </section>

      <Chairs />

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
            dedicated work area, internet with a second line behind it, and
            power that keeps you working when the street goes dark.
          </p>
          <p>
            If your laptop gets moody or your phone gets stubborn, there’s
            someone to ask, Monday to Saturday, 10am to 6pm. You keep your mind
            on what you came to do.
          </p>
        </div>
      </section>

      <section className="chapter-band">
        <div className="chapter wrap">
          <div>
            <h2>The joy of being looked after.</h2>
            <p>
              Fresh linen. Morning tea and breakfast, made for you. Rooms that
              are tidied every day, and washing that comes back clean every
              week.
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

      <Pilots />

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
