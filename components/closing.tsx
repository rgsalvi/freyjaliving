import Link from "next/link";
import { enquiryPath, site } from "@/content/site";

export function Closing() {
  return (
    <section className="closing">
      <div className="wrap closing-grid">
        <div>
          <h2>Ready to make yourself at home?</h2>
          <p>
            Come for a week, stay for a few, or make Siolim your home away from
            home for a while.
          </p>
          <div className="actions">
            <Link href={enquiryPath} className="button button-light">
              {site.cta}
            </Link>
            <Link href="/contact" className="text-link">
              Talk to us first
            </Link>
          </div>
        </div>
        <ul className="closing-links">
          <li>
            <Link href="/faq#who-freyja-is-for">Who can stay?</Link>
          </li>
          <li>
            <Link href="/faq#working">Can I work properly from here?</Link>
          </li>
          <li>
            <Link href="/faq#the-space">What will I share?</Link>
          </li>
          <li>
            <Link href="/faq#inclusions">What is taken care of?</Link>
          </li>
          <li>
            <Link href="/faq#how-long">How long can I stay?</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
