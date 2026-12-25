import type { Metadata } from "next";
import Link from "next/link";
import { ChairsPreview } from "@/components/chairs";
import { Closing } from "@/components/closing";
import { MilestoneGift } from "@/components/milestone-gift";
import { Photo } from "@/components/photo";
import { Portrait } from "@/components/portrait";
import { StayExplorer } from "@/components/stay-explorer";
import { ensoVilla, firstFloorOpening, marigold } from "@/content/homes";
import { enquiryPath, site } from "@/content/site";
import { pilots } from "@/content/pilots";
import { team } from "@/content/women";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: siteUrl,
  logo: `${siteUrl}/brand/lockup.png`,
  ...(site.contact.instagram && { sameAs: [site.contact.instagram] }),
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }}
      />

      <section className="hero">
        <div className="hero-text">
          <h1>A life that makes room for all of you.</h1>
          <p className="lead">
            Thoughtfully serviced homes for women who want to work, live and
            explore on their own terms. Our first two homes are in North Goa, in
            Colvale and Siolim.
          </p>
          <div className="actions">
            <Link href={enquiryPath} className="button">
              {site.cta}
            </Link>
            <Link href="/the-freyja-way" className="text-link">
              Discover the Freyja way
            </Link>
          </div>
          <p className="hero-status">
            Women-only workcation stays. Take a bed, a room or a whole home.
            {(site.status === "opening-soon" || site.status === "testing") &&
              ` We open ${marigold.opening.when}.`}
          </p>
        </div>
        <Photo
          name="palmRoad"
          shape="sweep-left"
          sizes="(min-width: 900px) 54vw, 100vw"
          className="hero-photo"
          priority
        />
      </section>

      <section className="manifesto wrap">
        <div className="manifesto-text">
          <h2>Work matters. So do you.</h2>
          <p className="lead">
            You can love what you do and still want more from your day. A slow
            morning. A place to concentrate. A conversation after work. A home
            with the little things taken care of. Freyja is for women who want
            all of that, without choosing between one and the other.
          </p>
        </div>
        <Photo
          name="writingAtDesk"
          ratio="3 / 2"
          sizes="(min-width: 900px) 52vw, 100vw"
          className="manifesto-wide"
        />
        <Photo
          name="readingOutdoors"
          ratio="4 / 5"
          sizes="(min-width: 900px) 30vw, 70vw"
          className="manifesto-tall"
        />
      </section>

      <section className="essentials">
        <div className="wrap split-list">
          <div className="split-list-head">
            <h2>Your work comes with you. So does your life.</h2>
            <Link href="/living-with-us" className="text-link">
              See how living with us works
            </Link>
          </div>
          <dl className="ruled-list">
            <div>
              <dt>Dedicated work areas</dt>
              <dd>
                Space set up for work in every home, with charging docks and
                good lamps, so you never have to work from your bed.
              </dd>
            </div>
            <div>
              <dt>Internet and power you can depend on</dt>
              <dd>
                Fast Wi-Fi, a second connection ready if the first one drops,
                and backup power for the Wi-Fi, the lights and every socket you
                plug into.
              </dd>
            </div>
            <div>
              <dt>IT support with every stay</dt>
              <dd>
                Moody laptop? Stubborn phone? Tell us. We got you. Monday to
                Saturday, 10am to 6pm.
              </dd>
            </div>
            <div>
              <dt>Under the weather?</dt>
              <dd>
                We’re on call with a doctor, nurse and hot soup. On us. Always.
              </dd>
            </div>
            <div>
              <dt>A team that takes care of the details</dt>
              <dd>
                An all-women team in the home, a concierge through the day and
                an SOS contact all night, every night.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="siolim">
        <div className="wrap siolim-grid">
          <Photo
            name="ensoOutside"
            shape="sweep-right"
            sizes="(min-width: 900px) 46vw, 100vw"
            className="siolim-photo"
          />
          <div className="siolim-text">
            <h2>Make yourself at home in Goa.</h2>
            <p className="lead">
              Come for a change of scenery. Stay for the life you get to live
              here.
            </p>
            <p>
              Marigold is an apartment with two shared bedrooms in Colvale,
              Siolim’s lush, quiet neighbour, opening {marigold.opening.when}.
              Enso Villa, in Siolim itself, opens its ground floor{" "}
              {ensoVilla.opening.when} and its first floor{" "}
              {firstFloorOpening.when}. Both come with the same care, and with
              ample parking for bikes and a car.
            </p>
            <div className="actions">
              <Link href="/homes" className="button">
                See our homes
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="ways wrap">
        <div className="section-head">
          <h2>A little space of your own. Or a whole home.</h2>
          <p>
            You can book a bed, a room or the whole place in both homes, or one
            floor of Enso Villa. Choose one to see what would be yours in
            Marigold, and what you’d share.
          </p>
        </div>
        <StayExplorer />
      </section>

      <section className="little-things">
        <div className="wrap little-things-grid">
          <div className="little-things-text">
            <h2>Some things are worth being looked after for.</h2>
            <p className="lead">
              There’s something lovely about having your first cup of tea
              brought to you. At Freyja, the little things matter.
            </p>
            <p>
              A chef every morning, with breakfast included. Your washing done
              every week. Fresh 300-thread-count linen, and a home that’s tidied
              every day while you get on with yours.
            </p>
            <Link href="/living-with-us#rituals" className="text-link">
              The little rituals
            </Link>
          </div>
          <Photo
            name="morningMug"
            ratio="4 / 3"
            sizes="(min-width: 900px) 58vw, 100vw"
          />
        </div>
      </section>

      <ChairsPreview />

      <section className="company wrap">
        <Photo
          name="friendsLaughing"
          ratio="4 / 5"
          sizes="(min-width: 900px) 40vw, 100vw"
          className="company-tall"
        />
        <div className="company-text">
          <h2>Your space. Good company, when you want it.</h2>
          <p className="lead">
            There’s a comfortable living room when you’d like to talk, and
            nobody will mind when you wouldn’t.
          </p>
          <p>
            Everyone staying is a woman, and so is everyone on the team in the
            home. Nobody plans your evenings for you.
          </p>
          <Link href="/living-with-us#support" className="text-link">
            How we look after you
          </Link>
        </div>
        <Photo
          name="leafyTerrace"
          ratio="3 / 2"
          sizes="(min-width: 900px) 34vw, 80vw"
          className="company-wide"
        />
      </section>

      <section className="women-preview wrap">
        <div className="women-preview-head">
          <h2>Meet the women of Freyja.</h2>
          <Link href="/women-of-freyja" className="text-link">
            Get to know the team
          </Link>
        </div>
        <ul>
          {team.map((woman) => (
            <li key={woman.name}>
              <Portrait woman={woman} sizes="(min-width: 900px) 22vw, 45vw" />
              <h3>{woman.name}</h3>
              <p>{woman.line}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pace wrap">
        <div className="pace-text">
          <h2>Go at your own pace.</h2>
          <p className="lead">Make Goa yours, one little road at a time.</p>
        </div>
        <div className="pace-text">
          <p>
            There are low-speed e-bikes and helmets at both homes for quiet
            local roads, free to use while you stay. When you’d rather be
            driven, we’ll help you arrange a car with a police-verified driver.
          </p>
          {pilots.show && (
            <p>
              And from {pilots.starts}, local women on our team will take you
              around by bike, free, between 7am and 7pm.{" "}
              <Link href="/the-freyja-way#pilots">
                See Goa with our bike pilots
              </Link>
              .
            </p>
          )}
          <p>
            Dinner ran late? A Friend of Freyja will drive you home. He’s one of
            four police-verified taxi drivers who’ve been getting our own women
            around Goa for years. You’ll know the fare before you get in, and
            you pay him directly.
          </p>
          <Link href="/living-with-us#explore" className="text-link">
            Getting around
          </Link>
        </div>
        <div className="pace-photos">
          <Photo
            name="usgaoRoad"
            sizes="(min-width: 900px) 20vw, 45vw"
            className="pace-road"
          />
          <Photo
            name="panajiStreet"
            sizes="(min-width: 900px) 46vw, 100vw"
            className="pace-street"
          />
          <Photo
            name="vagatorBeach"
            sizes="(min-width: 900px) 24vw, 45vw"
            className="pace-beach"
          />
        </div>
      </section>

      <MilestoneGift />
      <Closing />
    </>
  );
}
