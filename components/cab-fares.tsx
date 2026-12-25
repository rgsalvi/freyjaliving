import { cabs, nightFare } from "@/content/cabs";
import { rupees } from "@/content/homes";

export function CabFares() {
  return (
    <section id="cab-fares" className="split-list cab-fares wrap">
      <div className="split-list-head">
        <h2>What the cab costs. ’Cause, Goa.</h2>
        <p>
          These are this season’s fares. Pay the driver directly when you’re
          dropped off, by UPI or in cash. Freyja never takes a commission.
        </p>
      </div>
      <div>
        <table>
          <caption className="visually-hidden">
            Cab fares from either home, by day and at night
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">Trip</span>
              </th>
              {cabs.cars.map(({ name, example }) => (
                <th key={name} scope="col">
                  {name}
                  <small>{example}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cabs.trips.map(({ name, detail, fares }) => (
              <tr key={name}>
                <th scope="row">
                  {name}
                  <small>{detail}</small>
                </th>
                {fares.map((fare, index) => (
                  <td key={cabs.cars[index].name}>
                    {rupees(fare)}
                    <small>{rupees(nightFare(fare))} at night</small>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Night is 8pm to 6am. If you go over a full day, it’s{" "}
          {rupees(cabs.extraHour)} for each extra hour and{" "}
          {rupees(cabs.extraKm)} for each extra kilometre, and 25% more at
          night.
        </p>
        <p>
          It’s high season, so a short ride home costs more than usual. We’ll
          tell you the fare before you get in.
        </p>
        <p>
          Tolls are extra, and so is parking, though most restaurants don’t
          charge for it.
        </p>
      </div>
    </section>
  );
}
