import Form from "next/form";
import { minimumNights, siolim } from "@/content/homes";

/** Carries dates, group size and space across to the booking page. */
export function DateStrip() {
  return (
    <Form action="/book" className="date-strip">
      <div className="field">
        <label htmlFor="strip-arrival">Arriving</label>
        <input id="strip-arrival" name="arrival" type="date" />
      </div>
      <div className="field">
        <label htmlFor="strip-departure">Leaving</label>
        <input id="strip-departure" name="departure" type="date" />
      </div>
      <div className="field">
        <label htmlFor="strip-women">Women</label>
        <select id="strip-women" name="women" defaultValue="1">
          <option value="1">One</option>
          <option value="2">Two</option>
          <option value="3">Three</option>
          <option value="4">Four</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="strip-stay">Space</label>
        <select id="strip-stay" name="stay" defaultValue="bed">
          {siolim.stayOptions.map((option) => (
            <option key={option.type} value={option.type}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
      <button className="button" type="submit">
        Plan this stay
      </button>
      <p className="date-strip-note">
        Stays are {minimumNights} nights or longer.
      </p>
    </Form>
  );
}
