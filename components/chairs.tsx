import Link from "next/link";
import { pilots } from "@/content/pilots";
import { whatsappLinkWith } from "@/content/site";

const criticiseLink = whatsappLinkWith("Hello, I have some criticism for you.");

function CriticiseUs() {
  return (
    <p>
      So{" "}
      {criticiseLink ? (
        <a href={criticiseLink}>criticise us</a>
      ) : (
        "criticise us"
      )}
      . We’re here for it. Make Freyja better for the next goddess.
    </p>
  );
}

/** What Freyja cares about, in Ram’s words. */
export function Chairs() {
  return (
    <section className="chairs" id="chairs">
      <div className="wrap">
        <h2>We argue about things like chairs.</h2>
        <ul className="chairs-list">
          <li>
            <h3>If we don’t love it, you don’t see it.</h3>
            <CriticiseUs />
          </li>
          <li>
            <h3>Freyja isn’t just the stuff inside your home.</h3>
            <p>
              She’s the hot buttered poie in the morning.
              {pilots.show &&
                " She’s the woman who takes you down the roads of her childhood."}
            </p>
          </li>
          <li>
            <h3>But the stuff matters too.</h3>
            <p>
              No love bombing, we promise. Only the lamp that follows you to
              bed, the steamer for the dress that didn’t survive the suitcase,
              and a hair straightener, just in case you don’t love the curls
              that Goa gives you.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}

/** The short version, for the home page. */
export function ChairsPreview() {
  return (
    <section className="chairs-preview wrap">
      <h2>We argue about things like chairs.</h2>
      <div>
        <p className="lead">If we don’t love it, you don’t see it.</p>
        <CriticiseUs />
        <Link href="/the-freyja-way#chairs" className="text-link">
          What else matters to us
        </Link>
      </div>
    </section>
  );
}
