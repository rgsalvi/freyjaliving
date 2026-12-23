import Link from "next/link";
import { pilots } from "@/content/pilots";

export function Pilots() {
  if (!pilots.show) return null;
  return (
    <section id="pilots" className="pilots">
      <div className="wrap">
        <h2>See Goa with a woman who knows it.</h2>
        <div className="pilots-text">
          <p className="lead">
            The best way to know a place is to go with someone who lives there.
            From {pilots.starts}, our guests can hop on behind a Freyja bike
            pilot and do just that.
          </p>
          <p>
            Our pilots are local women who know these roads, the quiet turnings
            and the places worth stopping for. You won’t need to ride or drive.
            It’s women taking women where they want to go.
          </p>
        </div>
        <dl className="pilots-facts">
          <div>
            <dt>Free</dt>
            <dd>Every ride, for Freyja guests and nobody else.</dd>
          </div>
          <div>
            <dt>7am to 7pm</dt>
            <dd>For the café, the beach, or a long way round to both.</dd>
          </div>
          <div>
            <dt>On our team</dt>
            <dd>
              Each pilot earns a salary, so good work goes to local women.
            </dd>
          </div>
        </dl>
        <Link href="/living-with-us#explore" className="text-link">
          How the rides will work
        </Link>
        <p className="pilots-close">
          Every goddess needs a chariot. Yours has two wheels, and a woman who
          knows the way.
        </p>
      </div>
    </section>
  );
}
