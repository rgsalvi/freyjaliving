"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { startBooking, type StartState } from "@/app/book/actions";
import {
  furthestArrivalDays,
  longestStayNights,
  spaces,
  type Space,
} from "@/content/booking";
import {
  findHome,
  homes,
  marigold,
  maxWomen,
  minimumNights,
  rupees,
  womenLabels,
  type Home,
} from "@/content/homes";
import { site } from "@/content/site";
import type { SpaceAvailability } from "@/lib/bookings";
import { addDays, nightsBetween, parseDate } from "@/lib/enquiry";
import {
  dateErrors,
  formatDate,
  money,
  refundDates,
  refundPercent,
  todayInIndia,
} from "@/lib/stays";
import { CheckoutPanel } from "./checkout";
import { Field, FieldError } from "./enquiry-form";

const isTest = site.status === "testing";

const lengths = [
  { nights: 7, label: "A week" },
  { nights: 14, label: "Two weeks" },
  { nights: 21, label: "Three weeks" },
  { nights: 28, label: "Four weeks" },
];

const never = () => () => {};
const useToday = () =>
  useSyncExternalStore(never, todayInIndia, () => undefined);

type Defaults = {
  home: Home;
  stay: string;
  women: number;
  arrival: string;
  departure: string;
};

const noChoices: Defaults = {
  home: marigold,
  stay: "bed",
  women: 1,
  arrival: "",
  departure: "",
};

/** Starts the form from the choices carried in the page address. */
export function BookingFormFromAddress() {
  const params = useSearchParams();
  const home = findHome(params.get("home")) ?? marigold;
  const women = Number(params.get("women"));
  const date = (name: string) => {
    const value = params.get(name) ?? "";
    return parseDate(value) === null ? "" : value;
  };
  return (
    <BookingForm
      defaults={{
        home,
        stay: params.get("stay") ?? "bed",
        women: women >= 1 && women <= maxWomen(home) ? Math.floor(women) : 1,
        arrival: date("arrival"),
        departure: date("departure"),
      }}
    />
  );
}

/** Keeps the chosen space if everyone fits, or moves to the first that does. */
function fitting(home: Home, women: number, wanted: (space: Space) => boolean) {
  const options = spaces.filter(
    (space) => space.home === home && space.maxGuests >= women,
  );
  return options.find(wanted) ?? options[0];
}

type Found = { search: string; options: SpaceAvailability[] | "failed" };

/** Asks which spaces are free, each time the home or the dates change. */
function useAvailability(search: string | null, refresh: unknown) {
  const [found, setFound] = useState<Found>();
  useEffect(() => {
    if (!search) return;
    const request = new AbortController();
    fetch(`/api/availability?${search}`, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((options) => setFound({ search, options }))
      .catch(() => {
        if (!request.signal.aborted) setFound({ search, options: "failed" });
      });
    return () => request.abort();
  }, [search, refresh]);
  return found?.search === search ? found?.options : undefined;
}

export function BookingForm({ defaults = noChoices }: { defaults?: Defaults }) {
  const [home, setHome] = useState(defaults.home);
  const [women, setWomen] = useState(defaults.women);
  const [space, setSpace] = useState(() =>
    fitting(
      defaults.home,
      defaults.women,
      ({ stay }) => stay === defaults.stay,
    ),
  );
  const [arrival, setArrival] = useState(defaults.arrival);
  const [departure, setDeparture] = useState(defaults.departure);
  const [isEditing, setEditing] = useState(false);
  const [state, action, pending] = useActionState<StartState, FormData>(
    startBooking,
    { status: "idle" },
  );
  const form = useRef<HTMLFormElement>(null);
  const alert = useRef<HTMLDivElement>(null);
  const today = useToday();

  const problems =
    today && arrival && departure
      ? dateErrors(arrival, departure, today)
      : null;
  const hasDates = problems !== null && Object.keys(problems).length === 0;
  const nights = nightsBetween(arrival, departure);
  const available = useAvailability(
    hasDates
      ? new URLSearchParams({ home: home.slug, arrival, departure }).toString()
      : null,
    state,
  );
  const found = Array.isArray(available)
    ? available.find(({ id }) => id === space.id)
    : undefined;
  const isPaying = state.status === "pay" && !isEditing && !pending;

  useEffect(() => {
    if (state.status === "invalid") {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    } else if (state.status === "failed" || state.status === "taken") {
      alert.current?.focus();
    }
  }, [state]);

  const errors = state.status === "invalid" ? state.errors : {};
  const opens = spaces
    .filter((item) => item.home === home)
    .map((item) => item.opening.earliestArrival)
    .sort()[0];
  const tomorrow = today && addDays(today, 1);
  const earliest = tomorrow && tomorrow > opens ? tomorrow : opens;

  function withPrice(summary: string, price: string) {
    return (
      <>
        {summary} <span className="stay-choice-price">{price}</span>
      </>
    );
  }

  function describe(item: Space) {
    if (women > item.maxGuests) {
      return item.maxGuests === 1
        ? "For one woman."
        : `For up to ${womenLabels[item.maxGuests - 1].toLowerCase()} women.`;
    }
    const result = Array.isArray(available)
      ? available.find(({ id }) => id === item.id)
      : undefined;
    const rate = `${rupees(item.perNight)} a night, plus GST.`;
    if (!result) return withPrice(item.summary, rate);
    if (result.free) {
      return withPrice(
        item.summary,
        `${rate} ${money(result.quote.total)} for ${result.quote.nights} nights with GST.`,
      );
    }
    const opening =
      arrival < item.opening.earliestArrival
        ? `Opens on ${item.opening.date}.`
        : "Not free for these dates.";
    return result.nextFree && arrival >= item.opening.earliestArrival
      ? `${opening} The next ${result.quote.nights} nights free start on ${formatDate(result.nextFree)}.`
      : opening;
  }

  return (
    <div className="booking">
      <div>
        {isPaying && (
          <CheckoutPanel
            key={state.checkout.orderId}
            checkout={state.checkout}
            onRestart={() => setEditing(true)}
          />
        )}
        {/* Stays on the page while she pays, so nothing she typed is lost. */}
        <form
          ref={form}
          hidden={isPaying}
          action={action}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (pending) return;
            const data = new FormData(event.currentTarget);
            setEditing(false);
            startTransition(() => action(data));
          }}
        >
          <input
            type="hidden"
            name="total"
            value={found?.free ? found.quote.total : ""}
          />
          <div className="trap" aria-hidden="true">
            <label>
              Leave this empty
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <fieldset className="form-part">
            <legend>Which home?</legend>
            {homes.map((item) => (
              <label key={item.slug} className="stay-choice">
                <input
                  type="radio"
                  name="home"
                  value={item.slug}
                  checked={home === item}
                  disabled={women > maxWomen(item)}
                  onChange={() => {
                    setHome(item);
                    setSpace(
                      fitting(item, women, ({ stay }) => stay === space.stay),
                    );
                  }}
                />
                <span className="stay-choice-name">{item.name}</span>
                <span className="stay-choice-summary">
                  {women > maxWomen(item)
                    ? `${item.name} has room for ${womenLabels[maxWomen(item) - 1].toLowerCase()} women.`
                    : `${item.status === "opening-soon" ? `Opening ${item.opening.date}. ` : ""}${item.summary}`}
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="form-part">
            <legend>When would you like to come?</legend>
            <p className="field-hint">
              Stays are {minimumNights} nights or longer.
            </p>
            <div className="field-pair">
              <Field
                name="arrival"
                label="Arriving"
                error={
                  problems?.arrival ?? (arrival ? undefined : errors.arrival)
                }
              >
                {(props) => (
                  <input
                    {...props}
                    type="date"
                    min={earliest}
                    max={today && addDays(today, furthestArrivalDays)}
                    value={arrival}
                    onChange={(event) => {
                      const next = event.target.value;
                      // Moving the arrival keeps the length of the stay.
                      if (nights && nights > 0 && parseDate(next) !== null) {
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
                  problems?.departure ??
                  (departure ? undefined : errors.departure)
                }
              >
                {(props) => (
                  <input
                    {...props}
                    type="date"
                    min={addDays(arrival || earliest, minimumNights)}
                    max={arrival && addDays(arrival, longestStayNights)}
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
              {womenLabels.slice(0, maxWomen(home)).map((label, index) => (
                <label key={label} className="chip">
                  <input
                    type="radio"
                    name="women"
                    value={index + 1}
                    checked={women === index + 1}
                    onChange={() => {
                      setWomen(index + 1);
                      setSpace(
                        fitting(home, index + 1, (item) => item === space),
                      );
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
            <p className="field-hint" role="status">
              {!hasDates
                ? "Choose your dates above to see what’s free."
                : available === undefined
                  ? "Checking what’s free."
                  : available === "failed"
                    ? "We couldn’t check what’s free. Reload the page, or message us."
                    : available.some(
                          ({ id, free }) =>
                            free &&
                            spaces.find((item) => item.id === id)!.maxGuests >=
                              women,
                        )
                      ? `Showing what’s free from ${formatDate(arrival)} to ${formatDate(departure)}.`
                      : "Nothing is free for all of these dates."}
            </p>
            {spaces
              .filter((item) => item.home === home)
              .map((item) => {
                const isFree =
                  !Array.isArray(available) ||
                  available.some(({ id, free }) => id === item.id && free);
                return (
                  <label key={item.id} className="stay-choice">
                    <input
                      type="radio"
                      name="space"
                      value={item.id}
                      checked={space === item}
                      disabled={women > item.maxGuests || !isFree}
                      onChange={() => setSpace(item)}
                    />
                    <span className="stay-choice-name">{item.label}</span>
                    <span className="stay-choice-summary">
                      {describe(item)}
                    </span>
                  </label>
                );
              })}
            <FieldError
              name="space"
              error={
                errors.space ??
                (found && !found.free
                  ? `${space.label} isn’t free for these dates. Choose another space or other dates.`
                  : undefined)
              }
            />
          </fieldset>

          <fieldset className="form-part">
            <legend>Who’s booking?</legend>
            <Field name="name" label="Your name" error={errors.name}>
              {(props) => (
                <input {...props} autoComplete="name" maxLength={120} />
              )}
            </Field>
            <Field
              name="email"
              label="Email"
              hint="We’ll send your booking here."
              error={errors.email}
            >
              {(props) => (
                <input
                  {...props}
                  type="email"
                  autoComplete="email"
                  maxLength={200}
                />
              )}
            </Field>
            <Field
              name="phone"
              label="Phone"
              hint="Include the country code, such as +91."
              error={errors.phone}
            >
              {(props) => (
                <input
                  {...props}
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                />
              )}
            </Field>
            <Field
              name="message"
              label="Anything you’d like us to know (optional)"
            >
              {(props) => <textarea {...props} rows={3} maxLength={2000} />}
            </Field>
            <Check name="womenOnly" error={errors.womenOnly}>
              Freyja is women-only. Everyone in my group is a woman.
            </Check>
            <Check name="terms" error={errors.terms}>
              {isTest ? "I’ve read the" : "I agree to the"}{" "}
              <a href="/terms" target="_blank">
                booking terms
              </a>{" "}
              and the{" "}
              <a href="/cancellation-and-house-rules" target="_blank">
                cancellation and house rules
              </a>
              .
            </Check>
            {isTest && (
              <Check name="test" error={errors.test}>
                I understand this is a test. Nothing is charged and no stay is
                reserved. Freyja may get in touch about my dates.
              </Check>
            )}
          </fieldset>

          {(state.status === "failed" || state.status === "taken") && (
            <div className="form-failed" ref={alert} tabIndex={-1} role="alert">
              <p>
                {state.status === "failed"
                  ? state.message
                  : "Someone else has just booked this space. You haven’t been charged. Choose another space or other dates."}
              </p>
            </div>
          )}
          {found?.free && (
            <p className="price-line">
              {found.quote.nights} nights cost {money(found.quote.subtotal)},
              plus {money(found.quote.gst)} GST ({found.quote.gstPercent}%).
              Your total is <strong>{money(found.quote.total)}</strong>.
            </p>
          )}
          <button className="button" type="submit" aria-disabled={pending}>
            {pending
              ? "Holding your space"
              : isTest
                ? "Continue the test"
                : found?.free
                  ? `Pay ${money(found.quote.total)}`
                  : "Continue to payment"}
          </button>
          <p className="form-note">
            {isTest
              ? "This is a test, so you won’t be charged."
              : "Razorpay takes your payment. We never see or keep your card details."}{" "}
            Read our <Link href="/privacy">privacy notice</Link>.
          </p>
        </form>
      </div>

      <aside className="booking-summary" aria-label="Your stay so far">
        <h2>Your stay</h2>
        <dl aria-live="polite">
          <div>
            <dt>Home</dt>
            <dd>{home.name}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{home.location}</dd>
          </div>
          <div>
            <dt>Space</dt>
            <dd>{space.label}</dd>
          </div>
          <div>
            <dt>Dates</dt>
            <dd>
              {hasDates
                ? `${formatDate(arrival)} to ${formatDate(departure)}`
                : "Not chosen yet"}
            </dd>
          </div>
          <div>
            <dt>Women</dt>
            <dd>{womenLabels[women - 1]}</dd>
          </div>
          {found?.free && (
            <>
              <div>
                <dt>Stay</dt>
                <dd>
                  {money(found.quote.subtotal)}
                  <span className="summary-note">
                    {found.quote.nights} nights at {money(found.quote.perNight)}
                  </span>
                </dd>
              </div>
              <div>
                <dt>GST</dt>
                <dd>
                  {money(found.quote.gst)}
                  <span className="summary-note">
                    {found.quote.gstPercent}%
                  </span>
                </dd>
              </div>
              <div className="summary-total">
                <dt>Total</dt>
                <dd>{money(found.quote.total)}</dd>
              </div>
            </>
          )}
        </dl>
        <p>
          Whichever space you choose, breakfast, daily housekeeping, weekly
          washing and the e-bikes are included.
        </p>
        {hasDates && today && <RefundTerms arrival={arrival} today={today} />}
      </aside>
    </div>
  );
}

function RefundTerms({ arrival, today }: { arrival: string; today: string }) {
  const { full, half } = refundDates(arrival);
  const percent = refundPercent(arrival, today);
  return (
    <p>
      {percent === 100
        ? `Cancel by ${formatDate(full)} for a full refund, or by ${formatDate(half)} for half.`
        : percent === 50
          ? `Cancel by ${formatDate(half)} for a 50% refund. After that, there’s no refund.`
          : "Your stay starts within 2 weeks, so there’s no refund if you cancel."}
    </p>
  );
}

function Check({
  name,
  error,
  children,
}: {
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <label className="check">
        <input
          type="checkbox"
          name={name}
          value="yes"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <span>{children}</span>
      </label>
      <FieldError name={name} error={error} />
    </>
  );
}
