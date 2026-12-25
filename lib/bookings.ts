import { randomBytes, randomInt } from "node:crypto";
import type postgres from "postgres";
import {
  findSpace,
  holdMinutes,
  type Place,
  type Space,
} from "@/content/booking";
import { database, tables, type Transaction } from "./db";
import {
  capture,
  createOrder,
  isTestMode,
  paymentsForOrder,
  refund,
  type Payment,
} from "./razorpay";
import {
  choosePlace,
  isFree,
  nextFree,
  quote,
  todayInIndia,
  type Quote,
  type Taken,
} from "./stays";

export type Booking = {
  id: number;
  reference: string;
  token: string;
  status: "hold" | "confirmed" | "blocked" | "expired" | "cancelled";
  space: string | null;
  place: string;
  beds: string[];
  arrival: string;
  departure: string;
  women: number | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  per_night: number;
  subtotal: number;
  gst_percent: number;
  gst: number;
  total: number;
  /** The price in paise, before GST, of a stay agreed elsewhere. */
  agreed: number | null;
  order_id: string | null;
  payment_id: string | null;
  paid_at: Date | null;
  refund_amount: number;
  refund_id: string | null;
  refund_status: "pending" | "sent" | "failed" | null;
  refund_problem: string | null;
  expires_at: Date | null;
  /** When the guest was sent her confirmation, and the team its notice. */
  emailed_at: Date | null;
  team_emailed_at: Date | null;
  created_at: Date;
};

export type Guest = {
  women: number;
  name: string;
  email: string;
  phone: string;
  message: string;
};

/** Unpaid bookings one visitor can have open at once. */
const holdsPerVisitor = 4;

/**
 * Anyone can finish a test booking without paying, and each one sends emails. So
 * there's a limit for each visitor and for everyone together, every 24 hours.
 */
const testsPerVisitor = 15;
const testsPerDay = 40;

function newReference() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return `FL-${Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("")}`;
}

/** Changes to the calendar happen one at a time, so two can't cross. */
async function change<T>(work: (sql: Transaction) => Promise<T>) {
  const sql = await database();
  const { bookings, bedNights } = tables();
  return (await sql.begin(async (transaction) => {
    await transaction`select pg_advisory_xact_lock(7411)`;
    await transaction`
      with ended as (
        update ${transaction(bookings)} set status = 'expired'
        where status = 'hold' and expires_at < now()
        returning id
      )
      delete from ${transaction(bedNights)}
      where booking_id in (select id from ended)`;
    await transaction`
      delete from ${transaction(bedNights)} where booking_id in (
        select id from ${transaction(bookings)} where ${isFaded(transaction)}
      )`;
    return work(transaction);
  })) as T;
}

/** After a day, a test booking stops keeping others from trying its dates. */
const isFaded = (sql: Transaction) => sql`
  (${isTestMode()} and payment_id is not null
    and paid_at < now() - interval '1 day')`;

async function takenFrom(
  sql: Transaction,
  today: string,
  { exceptId = 0, exceptHold = "" } = {},
) {
  return sql<Taken[]>`
    select beds, arrival, departure from ${sql(tables().bookings)}
    where departure > ${today} and id <> ${exceptId}
      and not (status = 'hold' and token = ${exceptHold})
      and not coalesce(${isFaded(sql)}, false)
      and (status in ('confirmed', 'blocked')
        or (status = 'hold' and expires_at >= now()))`;
}

async function fillNights(sql: Transaction, booking: Booking) {
  await sql`
    insert into ${sql(tables().bedNights)} (bed, night, booking_id)
    select bed, ${booking.arrival}::date + day, ${booking.id}
    from unnest(${booking.beds}::text[]) as bed,
      generate_series(0, ${booking.departure}::date - ${booking.arrival}::date - 1) as day`;
}

async function clearNights(sql: Transaction, id: number) {
  await sql`delete from ${sql(tables().bedNights)} where booking_id = ${id}`;
}

async function insert(
  sql: Transaction,
  values: Partial<Booking> & { visitor?: string },
) {
  const row = {
    ...values,
    reference: newReference(),
    token: randomBytes(24).toString("base64url"),
  };
  const known = Object.fromEntries(
    Object.entries(row).filter(([, value]) => value !== undefined),
  );
  const [booking] = await sql<Booking[]>`
    insert into ${sql(tables().bookings)} ${sql(known as Record<string, postgres.JSONValue>)}
    returning *`;
  await fillNights(sql, booking);
  return booking;
}

async function update(
  sql: Transaction,
  id: number,
  values: { [Key in keyof Booking]?: Booking[Key] },
) {
  const [booking] = await sql<Booking[]>`
    update ${sql(tables().bookings)}
    set ${sql(values as Record<string, postgres.JSONValue>)}
    where id = ${id} returning *`;
  return booking;
}

export type SpaceAvailability = {
  id: string;
  free: boolean;
  nextFree: string | null;
  quote: Quote;
};

export async function availability(
  options: Space[],
  arrival: string,
  departure: string,
  /** This visitor's own hold, which must not look like someone else's. */
  ownHold?: string,
): Promise<SpaceAvailability[]> {
  const today = todayInIndia();
  const sql = await database();
  const taken = await takenFrom(sql as unknown as Transaction, today, {
    exceptHold: ownHold,
  });
  return options.map((space) => {
    const price = quote(space, arrival, departure);
    const free =
      arrival >= space.opening.earliestArrival &&
      choosePlace(space, taken, arrival, departure) !== undefined;
    return {
      id: space.id,
      free,
      nextFree: free
        ? null
        : nextFree(space, taken, arrival, price.nights, today),
      quote: price,
    };
  });
}

/** Keeps a space for a guest while she pays. Returns null if it has just gone. */
export async function hold(
  space: Space,
  arrival: string,
  departure: string,
  guest: Guest,
  visitor: string,
  /** The hold this visitor made a moment ago, if she is starting again. */
  previousToken?: string,
): Promise<Booking | "taken" | "too-many" | "enough-tests"> {
  const price = quote(space, arrival, departure);
  const { bookings } = tables();
  const held = await change(async (sql) => {
    if (previousToken) {
      const [previous] = await sql<Booking[]>`
        update ${sql(bookings)} set status = 'expired'
        where token = ${previousToken} and status = 'hold' returning *`;
      if (previous) await clearNights(sql, previous.id);
    }
    const [{ count }] = await sql<{ count: number }[]>`
      select count(*)::int as count from ${sql(bookings)}
      where status = 'hold' and visitor = ${visitor}`;
    if (count >= holdsPerVisitor) return "too-many" as const;
    if (isTestMode()) {
      const [tests] = await sql<{ all: number; hers: number }[]>`
        select count(*)::int as "all",
          (count(*) filter (where visitor = ${visitor}))::int as hers
        from ${sql(bookings)}
        where payment_id is not null and paid_at > now() - interval '1 day'`;
      if (tests.all >= testsPerDay || tests.hers >= testsPerVisitor) {
        return "enough-tests" as const;
      }
    }

    const taken = await takenFrom(sql, todayInIndia());
    const place = choosePlace(space, taken, arrival, departure);
    if (!place) return "taken" as const;
    return insert(sql, {
      ...guest,
      subtotal: price.subtotal,
      gst: price.gst,
      total: price.total,
      status: "hold",
      space: space.id,
      place: place.name,
      beds: place.beds,
      arrival,
      departure,
      per_night: price.perNight,
      gst_percent: price.gstPercent,
      visitor,
      expires_at: new Date(Date.now() + holdMinutes * 60_000),
    });
  });
  if (typeof held === "string") return held;

  try {
    const order = await createOrder(held.total, held.reference);
    return await change((sql) => update(sql, held.id, { order_id: order.id }));
  } catch (error) {
    await change(async (sql) => {
      await update(sql, held.id, { status: "expired" });
      await clearNights(sql, held.id);
    });
    throw error;
  }
}

export async function findBooking(token: string) {
  const sql = await database();
  const [booking] = await sql<Booking[]>`
    select * from ${sql(tables().bookings)} where token = ${token}`;
  return booking;
}

export type Settled =
  | { outcome: "confirmed" | "already" | "refunded"; booking: Booking }
  | { outcome: "unpaid" };

/**
 * Turns a payment into a confirmed booking. Safe to call many times for one
 * payment, because Razorpay may tell us about it more than once.
 *
 * If the guest paid after her space was released, she gets the space back if it
 * is still free, and a full refund if it is not.
 */
export async function settle(payment: Payment): Promise<Settled> {
  const paid = await capture(payment);
  if (paid.status !== "captured" || !paid.order_id) {
    return { outcome: "unpaid" };
  }
  const { bookings } = tables();
  const result = await change(async (sql) => {
    const [booking] = await sql<Booking[]>`
      select * from ${sql(bookings)} where order_id = ${paid.order_id}`;
    if (!booking) return null;
    if (paid.amount !== booking.total || paid.currency !== "INR") {
      throw new Error(`Payment ${paid.id} doesn't match ${booking.reference}.`);
    }
    if (booking.payment_id === paid.id) {
      return { outcome: "already" as const, booking };
    }
    if (booking.payment_id) return { outcome: "extra" as const, booking };

    const receipt = { payment_id: paid.id, paid_at: new Date() };
    if (booking.status === "hold") {
      return {
        outcome: "confirmed" as const,
        booking: await update(sql, booking.id, {
          ...receipt,
          status: "confirmed",
          expires_at: null,
        }),
      };
    }

    const taken = await takenFrom(sql, todayInIndia());
    const { arrival, departure } = booking;
    const place: Place | undefined = isFree(
      booking.beds,
      taken,
      arrival,
      departure,
    )
      ? { name: booking.place, beds: booking.beds }
      : choosePlace(findSpace(booking.space)!, taken, arrival, departure);
    if (place && booking.status === "expired") {
      const confirmed = await update(sql, booking.id, {
        ...receipt,
        status: "confirmed",
        place: place.name,
        beds: place.beds,
        expires_at: null,
      });
      await fillNights(sql, confirmed);
      return { outcome: "confirmed" as const, booking: confirmed };
    }
    return {
      outcome: "refunded" as const,
      booking: await update(sql, booking.id, {
        ...receipt,
        status: "cancelled",
        refund_amount: booking.total,
        refund_status: "pending",
      }),
    };
  });
  if (!result) return { outcome: "unpaid" };

  if (result.outcome === "extra") {
    // She paid twice for one booking, so the second payment goes back.
    await refund(paid.id, paid.amount, `extra-${paid.id}`);
    return { outcome: "already", booking: result.booking };
  }
  if (result.outcome === "refunded") {
    return { ...result, booking: await sendRefund(result.booking) };
  }
  return { outcome: result.outcome, booking: result.booking };
}

/** Asks Razorpay whether an unpaid booking has in fact been paid. */
export async function checkPayment(booking: Booking): Promise<Settled> {
  if (booking.payment_id) return { outcome: "already", booking };
  if (!booking.order_id) return { outcome: "unpaid" };
  for (const payment of await paymentsForOrder(booking.order_id)) {
    const settled = await settle(payment);
    if (settled.outcome !== "unpaid") return settled;
  }
  return { outcome: "unpaid" };
}

/** Bookings that may have been paid without us hearing about it. */
export async function unsettledBookings() {
  const sql = await database();
  return sql<Booking[]>`
    select * from ${sql(tables().bookings)}
    where order_id is not null and payment_id is null
      and status in ('hold', 'expired')
      and created_at > now() - interval '3 days'
    order by id desc limit 20`;
}

/** Sends a refund that has been recorded but not yet made. */
export async function sendRefund(booking: Booking) {
  const isDue =
    booking.payment_id &&
    booking.refund_amount > 0 &&
    booking.refund_status !== "sent";
  if (!isDue) return booking;
  let outcome: Pick<Booking, "refund_id" | "refund_status" | "refund_problem">;
  try {
    const { id } = await refund(
      booking.payment_id!,
      booking.refund_amount,
      `refund-${booking.reference}`,
    );
    outcome = { refund_id: id, refund_status: "sent", refund_problem: null };
  } catch (error) {
    console.error(`Refund for ${booking.reference} failed:`, error);
    outcome = {
      refund_id: null,
      refund_status: "failed",
      refund_problem: error instanceof Error ? error.message : "Unknown problem",
    };
  }
  return change(async (sql) => {
    const [latest] = await sql<Booking[]>`
      select * from ${sql(tables().bookings)} where id = ${booking.id}`;
    // Two attempts can overlap. One success is enough.
    return latest.refund_status === "sent"
      ? latest
      : update(sql, booking.id, outcome);
  });
}

/** Records that Razorpay could not complete a refund it had accepted. */
export async function refundFailed(refundId: string) {
  await change(
    (sql) => sql`
      update ${sql(tables().bookings)}
      set refund_status = 'failed',
        refund_problem = 'Razorpay could not complete it. Please check it in your Razorpay dashboard.'
      where refund_id = ${refundId}`,
  );
}

export async function markEmailed(
  id: number,
  column: "emailed_at" | "team_emailed_at",
) {
  const sql = await database();
  await sql`
    update ${sql(tables().bookings)} set ${sql(column)} = now() where id = ${id}`;
}

/* For the bookings page. */

export async function getBooking(id: number) {
  const sql = await database();
  const [booking] = await sql<Booking[]>`
    select * from ${sql(tables().bookings)} where id = ${id}`;
  return booking;
}

/** Everything on the calendar from this day on, and what was cancelled lately. */
export async function listBookings(from: string) {
  const sql = await database();
  const { bookings } = tables();
  const [current, cancelled] = await Promise.all([
    sql<Booking[]>`
      select * from ${sql(bookings)}
      where departure > ${from}
        and (status in ('confirmed', 'blocked')
          or (status = 'hold' and expires_at >= now()))
      order by arrival, id`,
    sql<Booking[]>`
      select * from ${sql(bookings)} where status = 'cancelled'
      order by (refund_status = 'failed') desc nulls last, cancelled_at desc nulls last, id desc
      limit 20`,
  ]);
  return { current: [...current], cancelled: [...cancelled] };
}

/** Adds a booking taken elsewhere, or closes a space. Returns null if it isn't free. */
export async function addByHand(
  place: Place,
  space: string | null,
  arrival: string,
  departure: string,
  details: Partial<Guest> & {
    status: "confirmed" | "blocked";
    agreed?: number;
  },
) {
  return change(async (sql) => {
    const taken = await takenFrom(sql, todayInIndia());
    if (!isFree(place.beds, taken, arrival, departure)) return null;
    return insert(sql, {
      ...details,
      space,
      place: place.name,
      beds: place.beds,
      arrival,
      departure,
    });
  });
}

/** Corrects what was agreed for a booking added by hand. */
export async function changeAgreed(
  id: number,
  women: number | null,
  agreed: number | null,
) {
  const sql = await database();
  const [booking] = await sql<Booking[]>`
    update ${sql(tables().bookings)} set women = ${women}, agreed = ${agreed}
    where id = ${id} and status = 'confirmed' and payment_id is null
      and (${women}::int is null or ${women}::int <= cardinality(beds))
    returning *`;
  return booking;
}

/** Moves a booking to other dates, in the same place if possible. */
export async function moveBooking(
  id: number,
  arrival: string,
  departure: string,
) {
  return change(async (sql) => {
    const [booking] = await sql<Booking[]>`
      select * from ${sql(tables().bookings)}
      where id = ${id} and status in ('confirmed', 'blocked')`;
    if (!booking) return null;
    const taken = await takenFrom(sql, todayInIndia(), {
      exceptId: id,
    });
    const space = findSpace(booking.space);
    const place = isFree(booking.beds, taken, arrival, departure)
      ? { name: booking.place, beds: booking.beds }
      : space && choosePlace(space, taken, arrival, departure);
    if (!place) return null;
    await clearNights(sql, id);
    const moved = await update(sql, id, {
      arrival,
      departure,
      place: place.name,
      beds: place.beds,
    });
    await fillNights(sql, moved);
    return moved;
  });
}

/** Cancels a booking, frees its nights and refunds this many paise. */
export async function cancelBooking(id: number, refundAmount: number) {
  const cancelled = await change(async (sql) => {
    const [booking] = await sql<Booking[]>`
      select * from ${sql(tables().bookings)}
      where id = ${id} and status in ('confirmed', 'blocked')`;
    if (!booking) return null;
    const amount = booking.payment_id
      ? Math.min(Math.max(refundAmount, 0), booking.total)
      : 0;
    await clearNights(sql, id);
    const [row] = await sql<Booking[]>`
      update ${sql(tables().bookings)}
      set status = 'cancelled', cancelled_at = now(), refund_amount = ${amount},
        refund_status = ${amount > 0 ? "pending" : null}
      where id = ${id} returning *`;
    return row;
  });
  return cancelled && sendRefund(cancelled);
}
