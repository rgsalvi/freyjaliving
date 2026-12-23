import type { StayType } from "@/content/homes";

type Access = "yours" | "shared" | "others";

/**
 * Who has the use of each space in the ground-floor apartment, for each way of
 * staying. It is a diagram of sharing, not a floor plan.
 */
function accessFor(stay: StayType) {
  const yoursUpTo = { bed: 1, room: 2, apartment: 4 }[stay];
  const personal = (index: number): Access =>
    index < yoursUpTo ? "yours" : "others";
  const common: Access = stay === "apartment" ? "yours" : "shared";
  return { personal, common };
}

const labels: Record<Access, string> = {
  yours: "Yours",
  shared: "Shared",
  others: "Another guest’s",
};

function Space({ name, access }: { name: string; access: Access }) {
  return (
    <li className="space" data-access={access}>
      <span className="space-name">{name}</span>
      <span className="space-access">{labels[access]}</span>
    </li>
  );
}

export function StayMap({ stay }: { stay: StayType }) {
  const { personal, common } = accessFor(stay);
  const each = (name: string, from: number, count: number) =>
    Array.from({ length: count }, (_, i) => (
      <Space key={i} name={name} access={personal(from + i)} />
    ));

  return (
    <div className="stay-map">
      <section>
        <h3>Bedroom one</h3>
        <ul>{each("Twin bed", 0, 2)}</ul>
      </section>
      <section>
        <h3>Bedroom two</h3>
        <ul>{each("Twin bed", 2, 2)}</ul>
      </section>
      <section className="stay-map-wide">
        <h3>One for each woman</h3>
        <ul className="four">
          {each("Desk", 0, 4)}
          {each("Vanity", 0, 4)}
        </ul>
      </section>
      <section className="stay-map-wide">
        <h3>For the whole apartment</h3>
        <ul className="four">
          <Space name="Two showers" access={common} />
          <Space name="Two WCs" access={common} />
          <Space name="Living room" access={common} />
          <Space name="Kitchen" access={common} />
        </ul>
      </section>
    </div>
  );
}
