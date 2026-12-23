"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  isStayType,
  minimumNights,
  opening,
  siolim,
  stayOption,
  type StayType,
} from "@/content/homes";
import { site } from "@/content/site";
import {
  addDays,
  capacityProblem,
  lengthProblem,
  nightsBetween,
  parseDate,
} from "@/lib/enquiry";
import { EnquiryForm, Field, FieldError, PersonFields } from "./enquiry-form";
import { StayMap } from "./stay-map";

const lengths = [
  { nights: 7, label: "A week" },
  { nights: 14, label: "Two weeks" },
  { nights: 21, label: "Three weeks" },
  { nights: 28, label: "Four weeks" },
];

const womenLabels = ["One", "Two", "Three", "Four"];

function localToday() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const never = () => () => {};

function useToday() {
  return useSyncExternalStore(never, localToday, () => undefined);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDate(date)!);
}

export type StayDefaults = {
  stay: StayType;
  women: number;
  arrival: string;
  departure: string;
};

const noChoices: StayDefaults = {
  stay: "bed",
  women: 1,
  arrival: "",
  departure: "",
};

/** Starts the form from the choices carried in the page address. */
export function StayFormFromAddress() {
  const params = useSearchParams();
  const stay = params.get("stay");
  const women = Number(params.get("women"));
  const date = (name: string) => {
    const value = params.get(name) ?? "";
    return parseDate(value) === null ? "" : value;
  };
  const chosen = isStayType(stay) ? stay : noChoices.stay;
  const count = women >= 1 && women <= 4 ? Math.floor(women) : 1;
  return (
    <StayForm
      defaults={{
        stay: smallestFit(chosen, count),
        women: count,
        arrival: date("arrival"),
        departure: date("departure"),
      }}
    />
  );
}

/** Keeps the chosen space if everyone fits, or moves up to one that does. */
function smallestFit(stay: StayType, women: number) {
  if (!capacityProblem(stay, women)) return stay;
  return siolim.stayOptions.find((option) => option.maxGuests >= women)!.type;
}

export function StayForm({ defaults = noChoices }: { defaults?: StayDefaults }) {
  const [arrival, setArrival] = useState(defaults.arrival);
  const [departure, setDeparture] = useState(defaults.departure);
  const [women, setWomen] = useState(defaults.women);
  const [stay, setStay] = useState<StayType>(defaults.stay);
  const today = useToday();
  const earliest =
    today && today > opening.earliestArrival ? today : opening.earliestArrival;

  const nights = nightsBetween(arrival, departure);
  const hasStay = nights !== null && nights >= minimumNights;
  const option = stayOption(stay);

  return (
    <div className="booking">
      <EnquiryForm
        kind="stay"
        submitLabel={site.cta}
        sent={
          <>
            <h2>Thank you. We have your details.</h2>
            <p>
              {hasStay
                ? `You asked about ${option.name.toLowerCase()} from ${formatDate(arrival)} to ${formatDate(departure)}.`
                : `You asked about ${option.name.toLowerCase()} in Siolim.`}{" "}
              Someone from Freyja will reply using the contact details you gave
              us. Nothing is reserved yet, and there is nothing to pay.
            </p>
            <Link href="/living-with-us" className="text-link">
              See what living with us is like
            </Link>
          </>
        }
      >
        {(errors) => (
          <>
            <fieldset className="form-part">
              <legend>When would you like to come?</legend>
              <p className="field-hint">
                Stays are {minimumNights} nights or longer. Leave this blank if
                you haven’t decided.
              </p>
              <div className="field-pair">
                <Field name="arrival" label="Arriving" error={errors.arrival}>
                  {(props) => (
                    <input
                      {...props}
                      type="date"
                      min={earliest}
                      value={arrival}
                      onChange={(event) => {
                        const next = event.target.value;
                        // Moving the arrival keeps the length of the stay.
                        if (hasStay && parseDate(next) !== null) {
                          setDeparture(addDays(next, nights));
                        }
                        setArrival(next);
                      }}
                    />
                  )}
                </Field>
                <Field
                  name="departure"
                  label="Leaving"
                  error={
                    departure && nights !== null
                      ? (lengthProblem(arrival, departure) ?? undefined)
                      : errors.departure
                  }
                >
                  {(props) => (
                    <input
                      {...props}
                      type="date"
                      min={addDays(arrival || earliest, minimumNights)}
                      value={departure}
                      onChange={(event) => setDeparture(event.target.value)}
                    />
                  )}
                </Field>
              </div>
              {arrival && (
                <div className="lengths" role="group" aria-label="Length of stay">
                  {lengths.map((length) => (
                    <button
                      key={length.nights}
                      type="button"
                      className="chip"
                      aria-pressed={nights === length.nights}
                      onClick={() =>
                        setDeparture(addDays(arrival, length.nights))
                      }
                    >
                      {length.label}
                    </button>
                  ))}
                </div>
              )}
            </fieldset>

            <fieldset className="form-part">
              <legend>How many women?</legend>
              <div className="counts">
                {womenLabels.map((label, index) => (
                  <label key={label} className="chip">
                    <input
                      type="radio"
                      name="women"
                      value={index + 1}
                      checked={women === index + 1}
                      onChange={() => {
                        setWomen(index + 1);
                        setStay(smallestFit(stay, index + 1));
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
              <FieldError name="women" error={errors.women} />
            </fieldset>

            <fieldset className="form-part">
              <legend>What space would you like?</legend>
              {siolim.stayOptions.map((item) => {
                const problem = capacityProblem(item.type, women);
                return (
                  <label key={item.type} className="stay-choice">
                    <input
                      type="radio"
                      name="stay"
                      value={item.type}
                      checked={stay === item.type}
                      disabled={problem !== null}
                      onChange={() => setStay(item.type)}
                    />
                    <span className="stay-choice-name">{item.name}</span>
                    <span className="stay-choice-summary">
                      {problem ?? item.summary}
                    </span>
                  </label>
                );
              })}
              <FieldError name="stay" error={errors.stay} />
            </fieldset>

            <fieldset className="form-part">
              <legend>How do we reach you?</legend>
              <PersonFields errors={errors} />
              <Field name="message" label="Anything you’d like to ask (optional)">
                {(props) => <textarea {...props} rows={4} maxLength={3000} />}
              </Field>
              <label className="check">
                <input
                  type="checkbox"
                  name="womenOnly"
                  value="yes"
                  aria-invalid={errors.womenOnly ? true : undefined}
                  aria-describedby={
                    errors.womenOnly ? "womenOnly-error" : undefined
                  }
                />
                <span>
                  Freyja is women-only. Everyone in my group is a woman.
                </span>
              </label>
              <FieldError name="womenOnly" error={errors.womenOnly} />
            </fieldset>
          </>
        )}
      </EnquiryForm>

      <aside className="booking-summary" aria-label="Your stay so far">
        <h2>Your stay in Siolim</h2>
        <dl>
          <div>
            <dt>Dates</dt>
            <dd>
              {hasStay
                ? `${formatDate(arrival)} to ${formatDate(departure)}, ${nights} nights`
                : "Not decided yet"}
            </dd>
          </div>
          <div>
            <dt>Women</dt>
            <dd>{womenLabels[women - 1]}</dd>
          </div>
          <div>
            <dt>Space</dt>
            <dd>{option.name}</dd>
          </div>
          <div>
            <dt>Rate</dt>
            <dd>
              {option.basis}. We’ll publish weekly and monthly rates
              before bookings open.
            </dd>
          </div>
        </dl>
        <StayMap stay={stay} />
      </aside>
    </div>
  );
}
