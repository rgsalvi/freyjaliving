import Form from "next/form";
import {
  maxWomen,
  minimumNights,
  womenLabels,
  type Home,
} from "@/content/homes";
import { enquiryPath } from "@/content/site";

/** Carries dates, group size and space across to the enquiry form, or to booking once it's open. */
export function DateStrip({ home }: { home: Home }) {
  return (
    <Form action={enquiryPath} className="date-strip">
      <input type="hidden" name="home" value={home.slug} />
      <div className="field">
        <label htmlFor="strip-arrival">Arriving</label>
        <input
          id="strip-arrival"
          name="arrival"
          type="date"
          min={home.opening.earliestArrival}
        />
      </div>
      <div className="field">
        <label htmlFor="strip-departure">Leaving</label>
        <input id="strip-departure" name="departure" type="date" />
      </div>
      <div className="field">
        <label htmlFor="strip-women">Women</label>
        <select id="strip-women" name="women" defaultValue="1">
          {womenLabels.slice(0, maxWomen(home)).map((label, index) => (
            <option key={label} value={index + 1}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="strip-stay">Space</label>
        <select
          id="strip-stay"
          name="stay"
          defaultValue={home.stayOptions[0].type}
        >
          {home.stayOptions.map((option) => (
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
        Opening {home.opening.date}. Stays are {minimumNights} nights or
        longer.
      </p>
    </Form>
  );
}
