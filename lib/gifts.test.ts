import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { findSpace } from "@/content/booking";
import { gifts } from "@/content/sharing";
import { addDays } from "./enquiry";
import { todayInIndia } from "./stays";

/** Uses the same throwaway database as bookings.test.ts. */
const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;

const { database, tables } = await import("./db");
const { addByHand, cancelBooking } = await import("./bookings");
const { giftsFor, pickGift, readGift } = await import("./gifts");

const [first, second] = gifts.map(({ name }) => name);

function form(values: Record<string, string>) {
  const data = new FormData();
  const all = {
    booking: "FL-ABC234",
    name: "Asha",
    instagram: "@asha",
    gift: first,
    ...values,
  };
  for (const [name, value] of Object.entries(all)) data.set(name, value);
  return data;
}

describe("the gift form", () => {
  it.each(["@Asha.Rao", "asha.rao", "https://www.instagram.com/asha.rao/?hl=en"])(
    "understands %s as an Instagram name",
    (instagram) => {
      expect(readGift(form({ instagram, booking: " fl-abc234 " }))).toEqual({
        ok: true,
        reference: "FL-ABC234",
        pick: { name: "Asha", instagram: "asha.rao", gift: first, detail: null },
      });
    },
  );

  it("only accepts gifts on the menu, and says what's missing", () => {
    const read = readGift(
      form({ gift: "A car", name: " ", instagram: "a b", booking: "7" }),
    );
    expect(read.ok || Object.keys(read.errors).sort()).toEqual([
      "booking",
      "gift",
      "instagram",
      "name",
    ]);
  });

  it("asks for her phone model with a phone case, and only then", () => {
    const phoneCase = gifts.find(({ question }) => question)!.name;
    const missing = readGift(form({ gift: phoneCase }));
    expect(missing.ok || Object.keys(missing.errors)).toEqual(["detail"]);
    expect(readGift(form({ gift: phoneCase, detail: " Pixel  9 " }))).toMatchObject({
      pick: { gift: phoneCase, detail: "Pixel 9" },
    });
    expect(readGift(form({ detail: "Pixel 9" }))).toMatchObject({
      pick: { gift: first, detail: null },
    });
  });
});

describe.skipIf(!url)("picking gifts", () => {
  const arrival = addDays(todayInIndia(), 60);
  const space = findSpace("marigold-standard-room")!;
  const book = async () =>
    (await addByHand(space.places[0], space.id, arrival, addDays(arrival, 7), {
      status: "confirmed",
      name: "Asha",
    }))!;
  const pick = (instagram: string, gift = first) => ({
    name: instagram,
    instagram,
    gift,
    detail: null as string | null,
  });

  beforeEach(async () => {
    const sql = await database();
    await sql`
      truncate ${sql(tables().bookings)}, ${sql(tables().bedNights)}, ${sql(tables().gifts)}`;
  });
  afterAll(async () => (await database()).end());

  it("gives each woman one, even if they all pick at once", async () => {
    const booking = await book();
    const results = await Promise.all(
      ["a", "b", "c", "d", "e"].map((name) =>
        pickGift(booking.reference, pick(name)),
      ),
    );
    expect(results.filter((result) => result === "full")).toHaveLength(3);
    expect((await giftsFor([booking])).get(booking.id)).toHaveLength(2);
  });

  it("lets her change her mind, a few times", async () => {
    const booking = await book();
    const picks = [first, first, second, first, second, first, second];
    const results = [];
    for (const gift of picks) {
      const result = await pickGift(booking.reference, pick("asha", gift));
      results.push(typeof result === "string" ? result : "picked");
    }
    expect(results).toEqual([
      "picked",
      "same",
      "picked",
      "picked",
      "picked",
      "picked",
      "too-many",
    ]);
    expect((await giftsFor([booking])).get(booking.id)).toMatchObject([
      { instagram: "asha", gift: first },
    ]);
  });

  it("lets her correct her phone model", async () => {
    const booking = await book();
    for (const detail of ["Pixel 8", "Pixel 9"]) {
      await pickGift(booking.reference, { ...pick("asha"), detail });
    }
    expect((await giftsFor([booking])).get(booking.id)).toMatchObject([
      { detail: "Pixel 9" },
    ]);
  });

  it("needs an upcoming stay that hasn't been cancelled", async () => {
    expect(await pickGift("FL-NOTONE", pick("asha"))).toBe("unknown");
    const booking = await book();
    await cancelBooking(booking.id, 0);
    expect(await pickGift(booking.reference, pick("asha"))).toBe("unknown");
  });
});
