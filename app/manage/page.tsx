import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ManageForm } from "@/components/manage-form";
import { LedgerSwitch } from "@/components/ledger-switch";
import { MissedPayments } from "@/components/missed-payments";
import { PhoneField } from "@/components/phone-field";
import { beds, spaces } from "@/content/booking";
import { homes } from "@/content/homes";
import {
  bookingUrl,
  isAnnounced,
  needsTeamEmail,
  placeName,
} from "@/lib/booking-emails";
import { listBookings, type Booking } from "@/lib/bookings";
import { ledgerOf, type Ledger } from "@/lib/db";
import { addDays, nightsBetween, parseDate } from "@/lib/enquiry";
import { giftsFor, type GiftPick } from "@/lib/gifts";
import { manageUrl } from "@/lib/manage-url";
import { chooseLedger, requireManager } from "@/lib/manager";
import { callLink } from "@/lib/phone";
import { isRazorpayReady, isTestMode } from "@/lib/razorpay";
import { formatDate, money, refundPercent, todayInIndia } from "@/lib/stays";
import {
  addBooking,
  cancel,
  changeDates,
  changeDetails,
  leave,
  resendConfirmation,
  retryRefund,
} from "./actions";

export const metadata: Metadata = {
  title: "Your Bookings",
  robots: { index: false, follow: false },
};

const daysShown = 28;

export default function ManagePage({ searchParams }: PageProps<"/manage">) {
  return (
    <div className="manage wrap page-end">
      <Suspense fallback={<h1>Your bookings</h1>}>
        <Bookings searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Bookings({
  searchParams,
}: Pick<PageProps<"/manage">, "searchParams">) {
  await requireManager();

  const today = todayInIndia();
  const { from, show } = await searchParams;
  const ledger = chooseLedger(show);
  const start =
    typeof from === "string" && parseDate(from) !== null ? from : today;
  const { current, cancelled } = await listBookings(
    ledger,
    start < today ? start : today,
  );
  const upcoming = current.filter(
    ({ status, departure }) => status !== "hold" && departure > today,
  );
  const gifts = await giftsFor(upcoming, ledger);

  return (
    <>
      <MissedPayments />
      <div className="manage-head">
        <h1>Your bookings</h1>
        <div className="actions">
          <Link href={manageUrl(ledger, { path: "/manage/numbers" })}>
            Your numbers
          </Link>
          <form action={leave}>
            <button className="link-button">Sign out</button>
          </form>
        </div>
      </div>
      <LedgerSwitch ledger={ledger} />
      {ledger === "test" ? (
        <p className="test-note">
          {isRazorpayReady()
            ? "Razorpay is in test mode. These are practice bookings, kept apart from real ones."
            : "These are test bookings, kept apart from real ones. A day after it’s made, a test booking stops blocking its dates."}
        </p>
      ) : (
        isTestMode() && (
          <p>
            Guests can’t book online yet, so these are the stays you’ve agreed
            with them yourself. They’ll keep their dates when online booking
            opens.
          </p>
        )
      )}
      <Calendar
        bookings={current}
        ledger={ledger}
        start={start}
        today={today}
      />

      <section>
        <h2>Coming up</h2>
        {upcoming.length ? (
          <ul className="manage-list">
            {upcoming.map((booking) => (
              <BookingItem
                key={booking.id}
                booking={booking}
                gifts={gifts.get(booking.id)}
                today={today}
              />
            ))}
          </ul>
        ) : (
          <p>No bookings yet.</p>
        )}
      </section>

      <section>
        <h2>Add a booking or close a space</h2>
        <p>
          Use this for a stay you’ve agreed by phone or WhatsApp, or to close a
          space for repairs. Nothing is charged.
        </p>
        <AddForm key={ledger} ledger={ledger} />
      </section>

      {cancelled.length > 0 && (
        <section>
          <h2>Cancelled</h2>
          <ul className="manage-list">
            {cancelled.map((booking) => (
              <CancelledItem key={booking.id} booking={booking} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Calendar({
  bookings,
  ledger,
  start,
  today,
}: {
  bookings: Booking[];
  ledger: Ledger;
  start: string;
  today: string;
}) {
  const days = Array.from({ length: daysShown }, (_, day) =>
    addDays(start, day),
  );
  const end = addDays(start, daysShown);
  const weekday = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    timeZone: "UTC",
  });
  return (
    <section>
      <div className="manage-head">
        <h2>
          {formatDate(start)} to {formatDate(addDays(end, -1))}
        </h2>
        <nav className="actions" aria-label="Calendar">
          <Link href={manageUrl(ledger, { from: addDays(start, -daysShown) })}>
            Earlier
          </Link>
          <Link href={manageUrl(ledger)}>Today</Link>
          <Link href={manageUrl(ledger, { from: end })}>Later</Link>
        </nav>
      </div>
      <div
        className="calendar"
        tabIndex={0}
        role="region"
        aria-label="Calendar of beds"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Bed</th>
              {days.map((day) => (
                <th
                  key={day}
                  scope="col"
                  data-today={day === today || undefined}
                >
                  <span>{weekday.format(parseDate(day)!)}</span>
                  {Number(day.slice(8))}
                </th>
              ))}
            </tr>
          </thead>
          {homes.map((home) => (
            <tbody key={home.slug}>
              <tr>
                <th scope="rowgroup" colSpan={daysShown + 1}>
                  <span>{home.name}</span>
                </th>
              </tr>
              {beds
                .filter((bed) => bed.home === home)
                .map((bed) => (
                  <tr key={bed.id}>
                    <th scope="row">{bed.name}</th>
                    {bedCells(bed.id, bookings, start, end)}
                  </tr>
                ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="field-hint">
        Each box is one night. Lined boxes are closed, and coral ones are held
        for someone who is paying now.
      </p>
    </section>
  );
}

function bedCells(
  bed: string,
  bookings: Booking[],
  start: string,
  end: string,
) {
  const cells = [];
  for (let day = start; day < end; ) {
    const night = day;
    const booking = bookings.find(
      (item) =>
        item.beds.includes(bed) &&
        item.arrival <= night &&
        item.departure > night,
    );
    const until = booking
      ? booking.departure < end
        ? booking.departure
        : end
      : addDays(day, 1);
    cells.push(
      booking ? (
        <td
          key={day}
          colSpan={nightsBetween(day, until)!}
          data-status={booking.status}
        >
          {booking.status === "blocked" ? (
            <span>{booking.name || "Closed"}</span>
          ) : booking.status === "hold" ? (
            <span>Paying</span>
          ) : (
            <a href={`#${booking.reference}`}>{booking.name}</a>
          )}
        </td>
      ) : (
        <td key={day} />
      ),
    );
    day = until;
  }
  return cells;
}

function BookingItem({
  booking,
  gifts = [],
  today,
}: {
  booking: Booking;
  gifts?: GiftPick[];
  today: string;
}) {
  const { id, name, email, phone, message, arrival, departure, total } =
    booking;
  const isBlock = booking.status === "blocked";
  const byPolicy = Math.round((total * refundPercent(arrival, today)) / 100);
  return (
    <li id={booking.reference}>
      <div>
        <h3>{isBlock ? `Closed${name ? `: ${name}` : ""}` : name}</h3>
        <p>
          {placeName(booking)}
          <br />
          {formatDate(arrival)} to {formatDate(departure)},{" "}
          {nightsBetween(arrival, departure)} nights
        </p>
        {!isBlock && (
          <p>
            {booking.reference}
            {booking.women &&
              `, ${booking.women === 1 ? "1 woman" : `${booking.women} women`}`}
            , {total ? `${money(total)} paid` : "added by hand"}
            {booking.agreed !== null &&
              `, ${booking.agreed ? `${money(booking.agreed)} agreed before GST` : "free of charge"}`}
          </p>
        )}
        {(email || phone) && (
          <p>
            {email && <a href={`mailto:${email}`}>{email}</a>}
            {email && phone && <br />}
            {phone && <a href={callLink(phone)}>{phone}</a>}
          </p>
        )}
        {message && <p className="manage-message">{message}</p>}
        {gifts.length > 0 && (
          <p>
            Welcome gifts
            {gifts.map(({ name, instagram, gift }) => (
              <span key={instagram} className="manage-gift">
                {gift}, for {name} (
                <a href={`https://www.instagram.com/${instagram}/`}>
                  @{instagram}
                </a>
                )
              </span>
            ))}
          </p>
        )}
        {email && !booking.emailed_at && (
          <p className="field-error">
            Her confirmation email hasn’t been sent. You can send it again under
            “Change or cancel”.
          </p>
        )}
        {needsTeamEmail(booking) && (
          <p className="field-error">
            Your own email about this booking hasn’t been sent.
          </p>
        )}
      </div>
      <details>
        <summary>Change or cancel</summary>
        {!isBlock && email && (
          <>
            <p>
              <a href={bookingUrl(booking)}>See what she sees</a>
            </p>
            <ManageForm
              action={resendConfirmation}
              label={
                isAnnounced(booking)
                  ? "Send both emails again"
                  : "Send her confirmation again"
              }
              quiet
            >
              <Which booking={booking} />
            </ManageForm>
          </>
        )}
        <ManageForm action={changeDates} label="Change dates">
          <Which booking={booking} />
          <Dates id={`move-${id}`} arrival={arrival} departure={departure} />
          {total > 0 && (
            <p className="field-hint">
              This doesn’t charge or refund any difference in price.
            </p>
          )}
        </ManageForm>
        {!isBlock && !booking.payment_id && (
          <ManageForm action={changeDetails} label="Save these details">
            <Which booking={booking} />
            <Agreed id={`agreed-${id}`} booking={booking} />
          </ManageForm>
        )}
        <ManageForm
          action={cancel}
          label={isBlock ? "Open this space again" : "Cancel this booking"}
        >
          <Which booking={booking} />
          {total > 0 && (
            <div className="field">
              <label htmlFor={`refund-${id}`}>Refund</label>
              <select id={`refund-${id}`} name="refund">
                <option value="policy">
                  By your cancellation terms: {money(byPolicy)}
                </option>
                <option value="full">Everything: {money(total)}</option>
                <option value="none">Nothing</option>
              </select>
            </div>
          )}
          {!isBlock && (
            <label className="check">
              <input type="checkbox" required />
              <span>
                Yes, cancel it{total > 0 && " and send this refund"}. This can’t
                be undone.
              </span>
            </label>
          )}
        </ManageForm>
      </details>
    </li>
  );
}

function Which({ booking }: { booking: Booking }) {
  return (
    <>
      <input type="hidden" name="id" value={booking.id} />
      <input type="hidden" name="ledger" value={ledgerOf(booking)} />
    </>
  );
}

function CancelledItem({ booking }: { booking: Booking }) {
  const { refund_amount, refund_status, refund_problem } = booking;
  return (
    <li>
      <div>
        <h3>{booking.name || "Closed space"}</h3>
        <p>
          {booking.reference}, {placeName(booking)}
          <br />
          {formatDate(booking.arrival)} to {formatDate(booking.departure)}
        </p>
        {refund_amount > 0 && (
          <p className={refund_status === "sent" ? undefined : "field-error"}>
            {refund_status === "sent"
              ? `${money(refund_amount)} refunded`
              : `${money(refund_amount)} not refunded yet. ${refund_problem ?? ""}`}
          </p>
        )}
      </div>
      {refund_amount > 0 && refund_status !== "sent" && (
        <ManageForm action={retryRefund} label="Send the refund">
          <Which booking={booking} />
        </ManageForm>
      )}
    </li>
  );
}

function AddForm({ ledger }: { ledger: Ledger }) {
  return (
    <ManageForm action={addBooking} label="Add to the calendar">
      <input type="hidden" name="ledger" value={ledger} />
      <div className="counts">
        <label className="chip">
          <input type="radio" name="kind" value="confirmed" defaultChecked />A
          booking
        </label>
        <label className="chip">
          <input type="radio" name="kind" value="blocked" />
          Closed
        </label>
      </div>
      <div className="field">
        <label htmlFor="place">Space</label>
        <select id="place" name="place">
          {homes.map((home) => (
            <optgroup key={home.slug} label={home.name}>
              {spaces
                .filter((space) => space.home === home)
                .flatMap((space) =>
                  space.places.map((place, index) => (
                    <option key={place.name} value={`${space.id}|${index}`}>
                      {place.name}
                    </option>
                  )),
                )}
            </optgroup>
          ))}
        </select>
      </div>
      <Dates id="add" />
      <div className="field-pair">
        <Text name="name" label="Guest’s name, or why it’s closed" />
        <PhoneField label="Phone (optional)" />
      </div>
      <Text
        name="email"
        label="Email (optional). We’ll send a confirmation here."
        type="email"
      />
      <Agreed id="add" />
      <Text name="message" label="Note (optional)" />
    </ManageForm>
  );
}

function Dates({
  id,
  arrival,
  departure,
}: {
  id: string;
  arrival?: string;
  departure?: string;
}) {
  return (
    <div className="field-pair">
      <Text
        id={`${id}-arrival`}
        name="arrival"
        label="Arriving"
        type="date"
        value={arrival}
      />
      <Text
        id={`${id}-departure`}
        name="departure"
        label="Leaving"
        type="date"
        value={departure}
      />
    </div>
  );
}

/** For stays agreed elsewhere, so that they count in your numbers. */
function Agreed({ id, booking }: { id: string; booking?: Booking }) {
  return (
    <>
      <div className="field-pair">
        <Text
          id={`${id}-women`}
          name="women"
          label="How many women"
          type="number"
          min={1}
          value={booking?.women ?? undefined}
        />
        <Text
          id={`${id}-agreed`}
          name="agreed"
          label="Whole stay, before GST (₹)"
          type="number"
          min={0}
          value={
            booking && booking.agreed !== null
              ? booking.agreed / 100
              : undefined
          }
        />
      </div>
      <p className="field-hint">
        These count in your numbers. For a stay that’s on the house, write 0.
      </p>
    </>
  );
}

function Text({
  name,
  label,
  id = `add-${name}`,
  type = "text",
  value,
  min,
}: {
  name: string;
  label: string;
  id?: string;
  type?: string;
  value?: string | number;
  min?: number;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        min={min}
        defaultValue={value}
        required={type === "date"}
      />
    </div>
  );
}
