import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { findSpace } from "@/content/booking";
import { addDays } from "./enquiry";
import { todayInIndia } from "./stays";

/**
 * These need a throwaway Postgres database, because they check that it refuses
 * double bookings: TEST_DATABASE_URL=postgres://… npm test
 */
const url = process.env.TEST_DATABASE_URL;
if (url) {
  process.env.DATABASE_URL = url;
  process.env.RAZORPAY_KEY_ID = "rzp_test_key";
  process.env.RAZORPAY_KEY_SECRET = "secret";
}

const { database, tables } = await import("./db");
const {
  addByHand,
  availability,
  cancelBooking,
  checkPayment,
  findBooking,
  hold,
  listBookings,
  moveBooking,
  sendRefund,
  settle,
} = await import("./bookings");

const arrival = addDays(todayInIndia(), 60);
const departure = addDays(arrival, 7);
const guest = {
  women: 1,
  name: "Asha",
  email: "asha@example.com",
  phone: "+919876543210",
  message: "",
};
const space = (id: string) => findSpace(id)!;

let count = 0;
let refunds: { payment: string; amount: number; key: string }[] = [];
let isRefundBroken = false;
let orderPayments: object[] = [];

const razorpay = vi.fn(async (input: string, init: RequestInit) => {
  const path = String(input).replace("https://api.razorpay.com/v1", "");
  if (path === "/orders") return Response.json({ id: `order_${++count}` });
  if (path.startsWith("/orders/")) return Response.json({ items: orderPayments });
  const [, payment] = path.match(/^\/payments\/(.+)\/refund$/)!;
  if (isRefundBroken) {
    return Response.json(
      { error: { description: "Your balance is too low." } },
      { status: 400 },
    );
  }
  refunds.push({
    payment,
    amount: JSON.parse(String(init.body)).amount,
    key: (init.headers as Record<string, string>)["X-Refund-Idempotency"],
  });
  return Response.json({ id: `rfnd_${++count}` });
});

async function held(id: string, visitor = `visitor-${++count}`, previous?: string) {
  const booking = await hold(
    space(id),
    arrival,
    departure,
    guest,
    visitor,
    previous,
  );
  if (typeof booking === "string") throw new Error(booking);
  return booking;
}

const paymentFor = (booking: { order_id: string | null; total: number }) => ({
  id: `pay_${++count}`,
  order_id: booking.order_id,
  amount: booking.total,
  currency: "INR",
  status: "captured" as const,
});

async function expire(id: number) {
  const sql = await database();
  await sql`
    update ${sql(tables("test").bookings)}
    set expires_at = now() - interval '1 minute' where id = ${id}`;
}

describe.skipIf(!url)("bookings in the database", () => {
  beforeEach(async () => {
    vi.stubGlobal("fetch", razorpay);
    vi.spyOn(console, "error").mockImplementation(() => {});
    refunds = [];
    orderPayments = [];
    isRefundBroken = false;
    const sql = await database();
    await database("real");
    await sql`truncate ${sql(tables("real").bookings)}, ${sql(tables("real").bedNights)}, ${sql(tables("real").gifts)}`;
    await sql`truncate ${sql(tables("test").bookings)}, ${sql(tables("test").bedNights)}, ${sql(tables("test").gifts)}`;
  });

  afterAll(async () => (await database()).end());

  it("gives the last space to only one of many people booking at once", async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, index) =>
        hold(
          space("marigold-whole"),
          arrival,
          departure,
          guest,
          `racer-${index}`,
        ),
      ),
    );
    expect(results.filter((result) => typeof result === "object")).toHaveLength(1);
    expect(results.filter((result) => result === "taken")).toHaveLength(7);
  });

  it("sells four beds in Marigold, then no more", async () => {
    const sold = [];
    for (const id of ["marigold-standard-bed", "marigold-master-bed"]) {
      for (let bed = 0; bed < 2; bed++) sold.push(await held(id));
      await expect(held(id)).rejects.toThrow("taken");
    }
    expect(new Set(sold.flatMap(({ beds }) => beds)).size).toBe(4);
    await expect(held("marigold-standard-bed")).rejects.toThrow("taken");
    await expect(held("marigold-standard-room")).rejects.toThrow("taken");
  });

  it("keeps the price and place of a bed booked before the bedrooms had their own prices", async () => {
    const old = await held("marigold-master-bed");
    await settle(paymentFor(old));
    const sql = await database();
    await sql`
      update ${sql(tables("test").bookings)}
      set space = 'marigold-bed', total = 1470000 where id = ${old.id}`;
    const later = addDays(arrival, 30);
    expect(await moveBooking("test", old.id, later, addDays(later, 7))).toMatchObject({
      total: 1_470_000,
      beds: old.beds,
    });
    expect(findSpace("marigold-bed")).toMatchObject({ label: "Twin bed" });
  });

  it("stops a test booking from blocking its dates after a day", async () => {
    const whole = await held("marigold-whole");
    await settle(paymentFor(whole));
    await expect(held("marigold-standard-bed")).rejects.toThrow("taken");
    const sql = await database();
    await sql`
      update ${sql(tables("test").bookings)}
      set paid_at = now() - interval '25 hours' where id = ${whole.id}`;
    await expect(held("marigold-whole")).resolves.toMatchObject({
      status: "hold",
    });
    expect((await findBooking(whole.token)).status).toBe("confirmed");
  });

  it("limits test bookings, for each visitor and for everyone", async () => {
    const addTests = async (total: number, visitor: string) => {
      const sql = await database();
      await sql`
        insert into ${sql(tables("test").bookings)}
          (reference, token, status, place, beds, arrival, departure, visitor, payment_id, paid_at)
        select ${visitor} || n, ${visitor} || n, 'cancelled', 'x', '{}',
          ${arrival}, ${departure}, ${visitor}, ${visitor} || n, now()
        from generate_series(1, ${total}::int) as n`;
    };
    await addTests(15, "keen");
    await expect(held("marigold-standard-bed", "keen")).rejects.toThrow("enough-tests");
    await held("marigold-standard-bed", "someone-else");
    await addTests(25, "others");
    await expect(held("marigold-standard-bed", "new")).rejects.toThrow("enough-tests");
  });

  it("never lets the database hold one bed twice", async () => {
    const booking = await held("marigold-standard-bed");
    const sql = await database();
    await expect(
      sql`insert into ${sql(tables("test").bedNights)}
        values (${booking.beds[0]}, ${arrival}, ${booking.id})`,
    ).rejects.toThrow("duplicate key");
  });

  it("confirms a payment once, however often we hear about it", async () => {
    const booking = await held("marigold-master-room");
    const payment = paymentFor(booking);
    const outcomes = await Promise.all([
      settle(payment),
      settle(payment),
      settle(payment),
    ]);
    expect(outcomes.map(({ outcome }) => outcome).sort()).toEqual([
      "already",
      "already",
      "confirmed",
    ]);
    expect(await findBooking(booking.token)).toMatchObject({
      status: "confirmed",
      payment_id: payment.id,
      arrival,
      departure,
    });
  });

  it("refuses a payment of the wrong amount", async () => {
    const booking = await held("marigold-standard-bed");
    await expect(
      settle({ ...paymentFor(booking), amount: 100 }),
    ).rejects.toThrow("doesn't match");
    expect((await findBooking(booking.token)).status).toBe("hold");
  });

  it("ignores a failed payment", async () => {
    const booking = await held("marigold-standard-bed");
    expect(
      await settle({ ...paymentFor(booking), status: "failed" }),
    ).toEqual({ outcome: "unpaid" });
  });

  it("sends back a second payment for the same booking", async () => {
    const booking = await held("marigold-standard-bed");
    await settle(paymentFor(booking));
    const second = paymentFor(booking);
    expect((await settle(second)).outcome).toBe("already");
    expect(refunds).toEqual([
      { payment: second.id, amount: booking.total, key: `extra-${second.id}` },
    ]);
  });

  it("releases an unpaid space when its time is up", async () => {
    const booking = await held("marigold-whole");
    await expire(booking.id);
    await held("marigold-whole");
    expect((await findBooking(booking.token)).status).toBe("expired");
  });

  it("still confirms a late payment if the space is free", async () => {
    const booking = await held("marigold-whole");
    await expire(booking.id);
    const other = await held("enso-whole");
    expect(other.beds).toHaveLength(10);
    expect((await settle(paymentFor(booking))).outcome).toBe("confirmed");
    await expect(held("marigold-standard-bed")).rejects.toThrow("taken");
  });

  it("refunds a late payment in full if the space has gone", async () => {
    const booking = await held("marigold-whole");
    await expire(booking.id);
    await settle(paymentFor(await held("marigold-whole")));
    const payment = paymentFor(booking);
    expect(await settle(payment)).toMatchObject({
      outcome: "refunded",
      booking: { status: "cancelled", refund_status: "sent" },
    });
    expect(refunds).toMatchObject([
      { payment: payment.id, amount: booking.total },
    ]);
    expect((await settle(payment)).outcome).toBe("already");
    expect(refunds).toHaveLength(1);
  });

  it("finds a payment nobody told us about", async () => {
    const booking = await held("marigold-standard-bed");
    expect((await checkPayment(booking)).outcome).toBe("unpaid");
    orderPayments = [
      { ...paymentFor(booking), status: "failed" },
      paymentFor(booking),
    ];
    expect((await checkPayment(booking)).outcome).toBe("confirmed");
  });

  it("lets a guest change her mind without blocking herself", async () => {
    const first = await held("marigold-whole", "same");
    const second = await held("marigold-whole", "same", first.token);
    expect(second.id).not.toBe(first.id);
  });

  it("limits how many unpaid spaces one visitor can hold", async () => {
    for (let index = 0; index < 4; index++) await held("enso-first-bed", "greedy");
    await expect(held("enso-first-bed", "greedy")).rejects.toThrow("too-many");
  });

  it("frees the space if Razorpay can't start the payment", async () => {
    razorpay.mockImplementationOnce(async () =>
      Response.json({ error: { description: "Down" } }, { status: 500 }),
    );
    await expect(held("marigold-whole")).rejects.toThrow("Down");
    await held("marigold-whole");
  });

  it("cancels, refunds part and frees the nights", async () => {
    const booking = await held("marigold-whole");
    await settle(paymentFor(booking));
    const half = Math.round(booking.total / 2);
    expect(await cancelBooking("test", booking.id, half)).toMatchObject({
      status: "cancelled",
      refund_amount: half,
      refund_status: "sent",
    });
    expect(await cancelBooking("test", booking.id, half)).toBeNull();
    expect(refunds).toHaveLength(1);
    await held("marigold-whole");
  });

  it("remembers a refund that failed, and can send it again", async () => {
    const booking = await held("marigold-standard-bed");
    await settle(paymentFor(booking));
    isRefundBroken = true;
    const cancelled = (await cancelBooking("test", booking.id, booking.total))!;
    expect(cancelled).toMatchObject({
      refund_status: "failed",
      refund_problem: "Your balance is too low.",
    });
    isRefundBroken = false;
    expect((await sendRefund(cancelled)).refund_status).toBe("sent");
  });

  it("keeps bookings made by hand and online apart", async () => {
    const [place] = space("marigold-master-room").places;
    const added = await addByHand("test", place, "marigold-master-room", arrival, departure, {
      status: "blocked",
      name: undefined,
    });
    expect(added?.status).toBe("blocked");
    await expect(held("marigold-whole")).rejects.toThrow("taken");
    expect(
      await addByHand("test", place, "marigold-master-room", arrival, departure, {
        status: "confirmed",
      }),
    ).toBeNull();
    expect((await listBookings("test", todayInIndia())).current).toHaveLength(1);
  });

  it("keeps real stays and tests from ever touching each other", async () => {
    const whole = space("marigold-whole");
    const real = (await addByHand("real", whole.places[0], whole.id, arrival, departure, {
      status: "confirmed",
      name: "Asha",
      agreed: 5_000_000,
    }))!;
    expect(real).toMatchObject({ is_test: false, status: "confirmed" });

    // Visitors still get the test, with the same dates open to them.
    const [free] = await availability([whole], arrival, departure);
    expect(free.free).toBe(true);
    const tried = await held(whole.id);
    await settle(paymentFor(tried));
    expect(tried.is_test).toBe(true);

    // The test doesn't take the space, and a second real stay can't.
    expect(
      await addByHand("real", whole.places[0], whole.id, arrival, departure, {
        status: "confirmed",
      }),
    ).toBeNull();
    const names = async (ledger: "real" | "test") =>
      (await listBookings(ledger, todayInIndia())).current.map(({ id }) => id);
    expect(await names("real")).toEqual([real.id]);
    expect(await names("test")).toEqual([tried.id]);
    expect(await findBooking(real.token)).toBeUndefined();
    expect(await findBooking(real.token, "real")).toMatchObject({ id: real.id });

    // Cancelling one leaves the other alone.
    await cancelBooking("test", tried.id, 0);
    expect((await findBooking(real.token, "real")).status).toBe("confirmed");
    const later = addDays(arrival, 30);
    expect(
      await moveBooking("real", real.id, later, addDays(later, 7)),
    ).toMatchObject({ arrival: later, is_test: false, agreed: 5_000_000 });
  });

  it("never pretends to refund a real payment with test keys", async () => {
    const whole = space("marigold-whole");
    const real = (await addByHand("real", whole.places[0], whole.id, arrival, departure, {
      status: "confirmed",
    }))!;
    const sql = await database();
    await sql`
      update ${sql(tables("real").bookings)}
      set payment_id = 'pay_real', total = 100 where id = ${real.id}`;
    expect(await cancelBooking("real", real.id, 100)).toMatchObject({
      status: "cancelled",
      refund_status: "failed",
    });
    expect(refunds).toHaveLength(0);
  });

  it("moves a booking, even onto some of its own nights", async () => {
    const booking = await held("marigold-whole");
    await settle(paymentFor(booking));
    const later = addDays(arrival, 3);
    expect(
      await moveBooking("test", booking.id, later, addDays(later, 7)),
    ).toMatchObject({ arrival: later });
    const other = await hold(
      space("marigold-whole"),
      addDays(arrival, 20),
      addDays(arrival, 27),
      guest,
      "other",
    );
    expect(typeof other).toBe("object");
    expect(
      await moveBooking("test", booking.id, addDays(arrival, 18), addDays(arrival, 25)),
    ).toBeNull();
  });
});
