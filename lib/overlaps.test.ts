import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { findSpace, spaces } from "@/content/booking";
import { addDays } from "./enquiry";
import { todayInIndia } from "./stays";

/**
 * Checks that no two bookings can ever share a bed on the same night, whichever
 * spaces they are for. It runs as the live site does, with live keys, against a
 * throwaway Postgres database: TEST_DATABASE_URL=postgres://… npm test
 */
const url = process.env.TEST_DATABASE_URL;
if (url) {
  process.env.DATABASE_URL = url;
  process.env.RAZORPAY_KEY_ID = "rzp_live_key";
  process.env.RAZORPAY_KEY_SECRET = "secret";
}

const { database, tables } = await import("./db");
const {
  addByHand,
  availability,
  cancelBooking,
  hold,
  listBookings,
  moveBooking,
  settle,
} = await import("./bookings");

/**
 * Which bedrooms each space uses, written out by hand so that a mistake in
 * content/booking.ts can't hide here. "one" means any one of them.
 */
const layout: Record<string, { rooms: string[]; takes: "bed" | "one" | "all" }> = {
  "marigold-standard-bed": { rooms: ["M1"], takes: "bed" },
  "marigold-master-bed": { rooms: ["M2"], takes: "bed" },
  "marigold-standard-room": { rooms: ["M1"], takes: "one" },
  "marigold-master-room": { rooms: ["M2"], takes: "one" },
  "marigold-whole": { rooms: ["M1", "M2"], takes: "all" },
  "enso-ground-bed": { rooms: ["G1", "G2"], takes: "bed" },
  "enso-ground-room": { rooms: ["G1", "G2"], takes: "one" },
  "enso-ground-floor": { rooms: ["G1", "G2"], takes: "all" },
  "enso-first-bed": { rooms: ["F1", "F2", "F3"], takes: "bed" },
  "enso-first-room": { rooms: ["F1", "F2", "F3"], takes: "one" },
  "enso-first-floor": { rooms: ["F1", "F2", "F3"], takes: "all" },
  "enso-whole": { rooms: ["G1", "G2", "F1", "F2", "F3"], takes: "all" },
};

/** How many of a space can be sold for the same nights, with nothing else sold. */
const howMany = ({ rooms, takes }: (typeof layout)[string]) =>
  takes === "bed" ? rooms.length * 2 : takes === "one" ? rooms.length : 1;

/** Once every space has opened. */
const arrival = [
  addDays(todayInIndia(), 60),
  ...spaces.map(({ opening }) => addDays(opening.earliestArrival, 7)),
].sort().at(-1)!;
const departure = addDays(arrival, 7);
const guest = {
  women: 1,
  name: "Asha",
  email: "asha@example.com",
  phone: "+919876543210",
  message: "",
};
let count = 0;

const book = (id: string, from = arrival, to = departure) =>
  hold(findSpace(id)!, from, to, guest, `visitor-${++count}`);

async function pay(booking: Awaited<ReturnType<typeof book>>) {
  if (typeof booking === "string") throw new Error(booking);
  const { outcome } = await settle({
    id: `pay_${++count}`,
    order_id: booking.order_id,
    amount: booking.total,
    currency: "INR",
    status: "captured",
  });
  return { ...booking, outcome };
}

async function isOffered(id: string, from = arrival, to = departure) {
  const [{ free }] = await availability([findSpace(id)!], from, to);
  return free;
}

async function clear() {
  const sql = await database();
  await sql`truncate ${sql(tables("real").bookings)}, ${sql(tables("real").bedNights)}, ${sql(tables("real").gifts)}`;
}

/** Looks at the bookings themselves, without trusting the code that made them. */
async function clashes() {
  const sql = await database();
  return sql`
    select one.reference, two.reference as other
    from ${sql(tables("real").bookings)} one join ${sql(tables("real").bookings)} two
      on one.id < two.id and one.beds && two.beds
      and one.arrival < two.departure and two.arrival < one.departure
    where one.status in ('hold', 'confirmed', 'blocked')
      and two.status in ('hold', 'confirmed', 'blocked')`;
}

describe.skipIf(!url)("overlapping bookings", () => {
  beforeEach(async () => {
    vi.stubGlobal("fetch", async (address: string) =>
      Response.json({
        id: `${address.endsWith("/orders") ? "order" : "rfnd"}_${++count}`,
      }),
    );
    await clear();
  });
  afterAll(async () => (await database()).end());

  it("covers every space on sale, as real bookings", () => {
    expect(tables("real").schema).toBe("booking_live");
    expect(Object.keys(layout).sort()).toEqual(
      spaces.map(({ id }) => id).sort(),
    );
  });

  // Every space against every other, in both orders.
  it.each(
    Object.keys(layout).flatMap((first) =>
      Object.keys(layout).map((second) => [first, second]),
    ),
  )("once %s is sold out, only sells %s if it's elsewhere", async (first, second) => {
    for (let sold = 0; sold < howMany(layout[first]); sold++) {
      expect((await pay(await book(first))).outcome).toBe("confirmed");
    }
    const isShared = layout[second].rooms.some((room) =>
      layout[first].rooms.includes(room),
    );
    // A room can be sold out while others that the second space could use are free.
    const isLeft =
      layout[second].takes !== "all" &&
      layout[second].rooms.some((room) => !layout[first].rooms.includes(room));
    const isExpected = !isShared || isLeft;
    expect(await isOffered(second)).toBe(isExpected);
    expect(typeof (await book(second))).toBe(isExpected ? "object" : "string");
    expect(await clashes()).toHaveLength(0);
  });

  it.each([
    ["marigold-standard-bed", "marigold-whole"],
    ["marigold-master-bed", "marigold-whole"],
    ["marigold-standard-bed", "marigold-standard-room"],
    ["marigold-master-bed", "marigold-master-room"],
    ["marigold-master-room", "marigold-whole"],
    ["enso-ground-bed", "enso-ground-floor"],
    ["enso-ground-bed", "enso-whole"],
    ["enso-first-bed", "enso-first-floor"],
    ["enso-first-room", "enso-whole"],
    ["enso-ground-floor", "enso-whole"],
    ["enso-first-floor", "enso-whole"],
  ])("refuses the larger space when just one %s is sold inside %s", async (small, large) => {
    await pay(await book(small));
    expect(await isOffered(large)).toBe(false);
    expect(await book(large)).toBe("taken");
  });

  it("counts nights, so one guest can arrive the day another leaves", async () => {
    await pay(await book("marigold-whole"));
    for (const [from, to] of [
      [-6, 1], // Its last night is the first night taken.
      [6, 13], // Its first night is the last night taken.
      [-3, 10], // Around it.
      [2, 4], // Inside it.
    ]) {
      const dates = [addDays(arrival, from), addDays(arrival, to)] as const;
      expect(await isOffered("marigold-master-bed", ...dates)).toBe(false);
      expect(await book("marigold-master-bed", ...dates)).toBe("taken");
    }
    expect(typeof (await book("marigold-whole", addDays(arrival, -7), arrival))).toBe("object");
    expect(typeof (await book("marigold-whole", departure, addDays(departure, 7)))).toBe("object");
    expect(await clashes()).toHaveLength(0);
  });

  it("respects a closed bed, room or floor, and won't close what's booked", async () => {
    const close = (id: string, place = 0) =>
      addByHand("real", findSpace(id)!.places[place], id, arrival, departure, {
        status: "blocked",
      });
    await close("enso-ground-bed", 3);
    for (const id of ["enso-ground-floor", "enso-whole"]) {
      expect(await book(id)).toBe("taken");
    }
    await pay(await book("enso-ground-room"));
    expect(await book("enso-ground-room")).toBe("taken");
    await pay(await book("enso-first-bed"));
    expect(await close("enso-first-floor")).toBeNull();
    expect(await close("enso-whole")).toBeNull();
    expect(await clashes()).toHaveLength(0);
  });

  it("won't move a booking onto another one, and frees the nights it leaves", async () => {
    const later = addDays(arrival, 30);
    const villa = await pay(await book("enso-whole"));
    const bed = await pay(await book("enso-first-bed", later, addDays(later, 7)));
    expect(await moveBooking("real", villa.id, addDays(later, 6), addDays(later, 13))).toBeNull();
    expect(await moveBooking("real", bed.id, arrival, departure)).toBeNull();
    expect(await moveBooking("real", villa.id, addDays(later, 7), addDays(later, 14))).not.toBeNull();
    expect(await moveBooking("real", bed.id, arrival, departure)).not.toBeNull();
    expect(await book("enso-whole")).toBe("taken");
    await cancelBooking("real", bed.id, 0);
    expect(typeof (await book("enso-whole"))).toBe("object");
    expect(await clashes()).toHaveLength(0);
  });

  it("keeps real bookings blocking however old they are", async () => {
    const booking = await pay(await book("marigold-whole"));
    const sql = await database();
    await sql`
      update ${sql(tables("real").bookings)}
      set paid_at = now() - interval '60 days' where id = ${booking.id}`;
    expect(await book("marigold-master-bed")).toBe("taken");
  });

  it("lets only bookings that fit through when everyone books at once", async () => {
    const ids = Object.keys(layout);
    for (let round = 0; round < 5; round++) {
      await clear();
      await Promise.all(
        Array.from({ length: 44 }, async (_, index) => {
          const from = addDays(arrival, (index * 5 + round) % 9);
          const booking = await book(ids[(index * 7 + round) % ids.length], from, addDays(from, 7));
          if (typeof booking === "object") await pay(booking);
        }),
      );
      expect(await clashes()).toHaveLength(0);
      const { current } = await listBookings("real", arrival);
      expect(current.length).toBeGreaterThan(1);
    }
  });
});
