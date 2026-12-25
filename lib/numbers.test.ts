import { afterAll, describe, expect, it } from "vitest";
import type { Booking } from "./bookings";
import {
  chooseQuarter,
  leftOver,
  noNotes,
  quarterNumbers,
  quarterOf,
  stillToAdd,
  updateText,
} from "./numbers";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;
const { database } = await import("./db");
const { readNotes, saveNotes } = await import("./quarters");

const first = quarterOf("2027-02-10");
const second = quarterOf("2027-04-01");

let count = 0;
function stay(values: Partial<Booking>): Booking {
  count++;
  return {
    id: count,
    reference: `FL-${count}`,
    status: "confirmed",
    beds: ["marigold-master-a"],
    arrival: "2027-02-01",
    departure: "2027-02-11",
    women: 1,
    email: `guest${count}@example.com`,
    phone: null,
    subtotal: 1_000_000,
    total: 1_050_000,
    payment_id: `pay_${count}`,
    refund_amount: 0,
    agreed: null,
    ...values,
  } as Booking;
}

const marigold = (bookings: Booking[], quarter = first, notes = noNotes) =>
  quarterNumbers(quarter, bookings, notes).homes[0];

describe("quarters", () => {
  it("covers three calendar months", () => {
    expect(first).toMatchObject({
      id: "2027-1",
      label: "January to March 2027",
      start: "2027-01-01",
      end: "2027-04-01",
    });
    expect(quarterOf("2027-12-31").end).toBe("2028-01-01");
  });

  it("starts with the first home's opening, and ignores odd addresses", () => {
    const { quarter, earlier, later } = chooseQuarter(undefined, "2026-12-25");
    expect([quarter.id, earlier, later?.id]).toEqual(["2027-1", null, "2027-2"]);
    expect(chooseQuarter("2020-1", "2027-05-01").quarter.id).toBe("2027-1");
    expect(chooseQuarter("9999-4", "2027-05-01").quarter.id).toBe("2027-4");
    expect(chooseQuarter("nonsense", "2027-05-01").quarter.id).toBe("2027-2");
  });
});

describe("how full the homes are", () => {
  it("counts each bed only from the day it opens", () => {
    const [home, villa] = quarterNumbers(first, []).homes;
    // 15 January to 31 March is 76 nights, and all of March is 31.
    expect(home.full).toEqual({ open: 4 * 76, booked: 0 });
    expect(villa.full).toEqual({ open: 4 * 31, booked: 0 });
    // The villa's first floor adds six beds from 1 May.
    expect(quarterNumbers(second, []).homes[1].full.open).toBe(4 * 91 + 6 * 61);
  });

  it("leaves out closed beds, and counts a shared test bed once", () => {
    const { full, months } = marigold([
      stay({}),
      stay({}),
      stay({ status: "blocked", beds: ["marigold-master-b"] }),
      stay({ status: "cancelled", beds: ["marigold-standard-a"] }),
    ]);
    expect(full).toEqual({ open: 4 * 76 - 10, booked: 10 });
    expect(months.map(({ booked }) => booked)).toEqual([0, 10, 0]);
  });
});

describe("income", () => {
  it("splits a stay between quarters by its nights", () => {
    const across = stay({ arrival: "2027-03-29", departure: "2027-04-08" });
    expect(marigold([across]).income).toBe(300_000);
    expect(marigold([across], second).income).toBe(700_000);
  });

  it("keeps what wasn't refunded, without GST", () => {
    expect(
      marigold([stay({ status: "cancelled", refund_amount: 525_000 })]).income,
    ).toBe(500_000);
  });

  it("uses the agreed price for stays added by hand, until they're cancelled", () => {
    const byHand = { payment_id: null, subtotal: 0, total: 0 };
    const agreed = stay({ ...byHand, agreed: 800_000 });
    const unknown = stay(byHand);
    const free = stay({ ...byHand, agreed: 0 });
    const cancelled = stay({ ...byHand, agreed: 900_000, status: "cancelled" });
    const numbers = quarterNumbers(first, [agreed, unknown, free, cancelled]);
    expect(numbers.homes[0].income).toBe(800_000);
    expect(numbers.noAmount).toEqual([unknown]);
  });

  it("shares joint costs by open bed nights, and waits for every cost", () => {
    const notes = {
      ...noNotes,
      costs: { marigold: 1000, "enso-villa": 0 },
      shared_cost: 428,
    };
    const [home, villa] = quarterNumbers(first, [stay({})], notes).homes;
    expect([home.sharedCost, villa.sharedCost]).toEqual([30_400, 12_400]);
    expect(leftOver(home)).toBe(1_000_000 - 100_000 - 30_400);
    expect(leftOver(marigold([], first, { ...notes, costs: {} }))).toBeNull();
  });
});

describe("guests who come back", () => {
  const past = stay({ email: "Asha@example.com", phone: "+91 98765 43210" });
  const later = { arrival: "2027-03-01", departure: "2027-03-08" };

  it.each([
    ["her email", { email: "asha@example.com " }, 1],
    ["her phone", { phone: "09876543210" }, 1],
    ["neither", {}, 0],
  ])("knows her by %s", (_, contact, expected) => {
    const numbers = quarterNumbers(first, [past, stay({ ...later, ...contact })]);
    expect(numbers.cameBack).toBe(expected);
  });

  it("doesn't count staying on, a cancelled stay, or one guest twice", () => {
    const email = past.email;
    const on = stay({ email, arrival: "2027-02-11", departure: "2027-02-18" });
    expect(quarterNumbers(first, [past, on]).cameBack).toBe(0);
    const never = stay({ email, status: "cancelled" });
    expect(quarterNumbers(first, [never, stay({ ...later, email })]).cameBack).toBe(0);
    const again = stay({ email, arrival: "2027-03-20", departure: "2027-03-27" });
    expect(
      quarterNumbers(first, [past, stay({ ...later, email }), again]).cameBack,
    ).toBe(1);
  });
});

describe("the update", () => {
  const notes = {
    costs: { marigold: 1000, "enso-villa": 50_000 },
    shared_cost: 0,
    sent_by_friends: 2,
    loved: "The tarts.",
    missed: "",
    next: "",
  };
  const bookings = [
    stay({ name: "Asha Rao" }),
    stay({ beds: ["enso-ground-1-a"], arrival: "2027-03-01", departure: "2027-03-11" }),
  ];

  it("says how it went, without names or amounts of money", () => {
    const text = updateText(
      first,
      quarterNumbers(first, bookings, notes),
      null,
      notes,
    );
    expect(text).toContain("Marigold was 3% full, since we opened on 15 January 2027.");
    expect(text).toContain("2 women came to stay, for 10 nights on average.");
    expect(text).toContain("A friend sent 2 of them to us.");
    expect(text).toContain("Marigold paid its own way.");
    expect(text).toContain("It covered 20% of its costs.");
    expect(text).toContain("What guests loved\nThe tarts.");
    expect(text).not.toMatch(/Asha|₹|What we got wrong/);
  });

  it("compares with the quarter before", () => {
    const text = updateText(
      second,
      quarterNumbers(second, []),
      quarterNumbers(first, bookings),
      noNotes,
    );
    expect(text).toContain("Marigold was 0% full, down from 3% last time.");
    expect(text).not.toContain("Paying our way");
  });

  it("says what's still missing", () => {
    const numbers = quarterNumbers(first, bookings, notes);
    expect(stillToAdd(first, numbers, notes, "2027-04-01")).toEqual([
      "Say what we got wrong.",
    ]);
    expect(stillToAdd(first, numbers, notes, "2027-03-31")[0]).toContain(
      "isn’t over",
    );
  });
});

describe.skipIf(!url)("notes in the database", () => {
  afterAll(async () => (await database()).end());

  it("saves them, and saves over them", async () => {
    const notes = { ...noNotes, costs: { marigold: 5 }, loved: "Tarts" };
    await saveNotes("2099-1", notes, "test");
    expect(await readNotes("2099-1", "test")).toEqual(notes);
    await saveNotes("2099-1", { ...notes, shared_cost: 7, loved: "" }, "test");
    expect(await readNotes("2099-1", "test")).toEqual({ ...notes, shared_cost: 7, loved: "" });
    expect(await readNotes("2099-2", "test")).toEqual(noNotes);
  });
});
