import { site } from "@/content/site";

/** Stays off the site until `showMilestoneGift` is switched on. */
export function MilestoneGift() {
  if (!site.showMilestoneGift) return null;
  return (
    <section className="gift">
      <div className="wrap">
        <h2>Seven days. Something that’s yours.</h2>
        <p>
          Stay with us for seven days and we’ll have a helmet made for you in
          Freyja’s colours, with your name on the back and a gold wing on either
          side. It’s for wherever you go next.
        </p>
      </div>
    </section>
  );
}
