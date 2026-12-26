"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  findHome,
  firstFloorOpening,
  homes,
  marigold,
  maxWomen,
  minimumNights,
  rateText,
  stayOption,
  womenLabels,
  type Home,
  type StayOption,
} from "@/content/homes";
import { site } from "@/content/site";
import {
  addDays,
  capacityProblem,
  earliestArrival,
  lengthProblem,
  nightsBetween,
  openingProblem,
  parseDate,
} from "@/lib/enquiry";
import { EnquiryForm, Field, FieldError } from "./enquiry-form";
import { PersonFields } from "./person-fields";
import { StayMap } from "./stay-map";

const lengths = [
  { nights: 7, label: "A week" },
  { nights: 14, label: "Two weeks" },
  { nights: 21, label: "Three weeks" },
  { nights: 28, label: "Four weeks" },
];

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
  home: Home;
  stay: StayOption;
  women: number;
  arrival: string;
  departure: string;
};

const noChoices: StayDefaults = {
  home: marigold,
  stay: marigold.stayOptions[0],
  women: 1,
  arrival: "",
  departure: "",
};

/** Starts the form from the choices carried in the page address. */
export function StayFormFromAddress() {
  const params = useSearchParams();
  const home = findHome(params.get("home")) ?? marigold;
  const stay = stayOption(home, params.get("stay")) ?? home.stayOptions[0];
  const women = Number(params.get("women"));
  const date = (name: string) => {
    const value = params.get(name) ?? "";
    return parseDate(value) === null ? "" : value;
  };
  const count = women >= 1 && women <= maxWomen(home) ? Math.floor(women) : 1;
  return (
    <StayForm
      defaults={{
        home,
        stay: smallestFit(home, stay, count),
        women: count,
        arrival: date("arrival"),
        departure: date("departure"),
      }}
    />
  );
}

/** Keeps the chosen space if everyone fits, or moves up to one that does. */
function smallestFit(home: Home, stay: StayOption, women: number) {
  if (!capacityProblem(stay, women)) return stay;
  return home.stayOptions.find((option) => option.maxGuests >= women)!;
}

function spaceIn(home: Home, stay: StayOption) {
  if (stay.type === "whole") return `all of ${home.name}`;
  const isFloor = stay.type === "ground-floor" || stay.type === "first-floor";
  return `${stay.name.toLowerCase()} ${isFloor ? "of" : "in"} ${home.name}`;
}

export function StayForm({
  defaults = noChoices,
}: {
  defaults?: StayDefaults;
}) {
  const [arrival, setArrival] = useState(defaults.arrival);
  const [departure, setDeparture] = useState(defaults.departure);
  const [women, setWomen] = useState(defaults.women);
  const [stay, setStay] = useState(defaults.stay);
  const [home, setHome] = useState(defaults.home);
  const today = useToday();
  const opens = earliestArrival(home, stay);
  const earliest = today && today > opens ? today : opens;

  const nights = nightsBetween(arrival, departure);
  const hasStay = nights !== null && nights >= minimumNights;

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
                ? `You asked about ${spaceIn(home, stay)} from ${formatDate(arrival)} to ${formatDate(departure)}.`
                : `You asked about ${spaceIn(home, stay)}.`}{" "}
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
              <legend>Which home?</legend>
              {homes.map((item) => {
                const tooSmall = women > maxWomen(item);
                return (
                  <label key={item.slug} className="stay-choice">
                    <input
                      type="radio"
                      name="home"
                      value={item.slug}
                      checked={home === item}
                      disabled={tooSmall}
                      onChange={() => {
                        setHome(item);
                        setStay(
                          smallestFit(
                            item,
                            stayOption(item, stay.type) ?? item.stayOptions[0],
                            women,
                          ),
                        );
                      }}
                    />
                    <span className="stay-choice-name">{item.name}</span>
                    <span className="stay-choice-summary">
                      {tooSmall
                        ? `${item.name} has room for ${womenLabels[maxWomen(item) - 1].toLowerCase()} women.`
                        : `${item.status === "opening-soon" ? `Opening ${item.opening.date}. ` : ""}${item.summary}`}
                    </span>
                  </label>
                );
              })}
              <FieldError name="home" error={errors.home} />
            </fieldset>

            <fieldset className="form-part">
              <legend>When would you like to come?</legend>
              <p className="field-hint">
                Stays are {minimumNights} nights or longer. Leave this blank if
                you haven’t decided.
              </p>
              <div className="field-pair">
                <Field
                  name="arrival"
                  label="Arriving"
                  error={
                    parseDate(arrival) !== null && arrival < opens
                      ? openingProblem(home, stay)
                      : errors.arrival
                  }
                >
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
                <div
                  className="lengths"
                  role="group"
                  aria-label="Length of stay"
                >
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
                {womenLabels.slice(0, maxWomen(home)).map((label, index) => (
                  <label key={label} className="chip">
                    <input
                      type="radio"
                      name="women"
                      value={index + 1}
                      checked={women === index + 1}
                      onChange={() => {
                        setWomen(index + 1);
                        setStay(smallestFit(home, stay, index + 1));
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
              {maxWomen(home) < womenLabels.length && (
                <p className="field-hint">
                  Five or more of you? Choose Enso Villa, which has room for ten
                  from {firstFloorOpening.date}.
                </p>
              )}
              <FieldError name="women" error={errors.women} />
            </fieldset>

            <fieldset className="form-part">
              <legend>What space would you like?</legend>
              {home.stayOptions.map((item) => {
                const problem = capacityProblem(item, women);
                return (
                  <label key={item.type} className="stay-choice">
                    <input
                      type="radio"
                      name="stay"
                      value={item.type}
                      checked={stay === item}
                      disabled={problem !== null}
                      onChange={() => setStay(item)}
                    />
                    <span className="stay-choice-name">{item.name}</span>
                    <span className="stay-choice-summary">
                      {problem ??
                        `${item.summary} ${rateText(item)}, plus GST.`}
                    </span>
                  </label>
                );
              })}
              <FieldError name="stay" error={errors.stay} />
            </fieldset>

            <fieldset className="form-part">
              <legend>How do we reach you?</legend>
              <PersonFields errors={errors} />
              <Field
                name="message"
                label="Anything you’d like to ask (optional)"
              >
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
        <h2>Your stay</h2>
        <dl>
          <div>
            <dt>Home</dt>
            <dd>{home.name}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{home.location}</dd>
          </div>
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
            <dd>{stay.name}</dd>
          </div>
          <div>
            <dt>Rate</dt>
            <dd>{rateText(stay)}, plus GST</dd>
          </div>
        </dl>
        {home.hasStayMap && <StayMap stay={stay} />}
      </aside>
    </div>
  );
}
