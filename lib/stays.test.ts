import { describe, expect, it } from "vitest";
import { beds, findSpace, spaces } from "@/content/booking";
import { cancellationTerms } from "@/content/policies";
import { readBooking } from "./booking-form";
import {
  choosePlace,
  dateErrors,
  nextFree,
  quote,
  refundPercent,
  todayInIndia,
  type Taken,
} from "./stays";

const space = (id: string) => findSpace(id)!;
const from = "2027-05-10";
const to = "2027-05-17";
const takes = (...ids: string[]): Taken => ({
  beds: ids,
  arrival: from,
  departure: to,
});
const freeWith = (...taken: Taken[]) =>
  spaces
    .filter((item) => choosePlace(item, taken, from, to))
    .map(({ id }) => id);

describe("which spaces are free", () => {
  it("offers everything when nothing is booked", () => {
    expect(freeWith()).toEqual(spaces.map(({ id }) => id));
  });

  it("covers all 14 beds, and only beds that exist", () => {
    const used = new Set(
      spaces.flatMap(({ places }) => places.flatMap((place) => place.beds)),
    );
    expect([...used].sort()).toEqual(beds.map(({ id }) => id).sort());
    expect(beds).toHaveLength(14);
  });

  it("closes the room and the home around a booked bed, but not the other bed", () => {
    const free = freeWith(takes("marigold-master-a"));
    expect(free).toContain("marigold-master-bed");
    expect(free).toContain("marigold-standard-bed");
    expect(free).toContain("marigold-standard-room");
    expect(free).not.toContain("marigold-master-room");
    expect(free).not.toContain("marigold-whole");
    expect(free).toContain("enso-whole");
  });

  it("closes a floor and the villa around a booked bed, but not the other floor", () => {
    const free = freeWith(takes("enso-first-2-b"));
    expect(free).not.toContain("enso-first-floor");
    expect(free).not.toContain("enso-whole");
    expect(free).toContain("enso-ground-floor");
    expect(free).toContain("enso-first-room");
  });

  it("closes everything in a home that is booked whole", () => {
    const whole = space("enso-whole").places[0].beds;
    expect(freeWith(takes(...whole)).every((id) => id.startsWith("marigold")))
      .toBe(true);
  });

  it("lets one guest arrive on the day another leaves", () => {
    const whole = space("marigold-whole");
    const taken = [takes(...whole.places[0].beds)];
    expect(choosePlace(whole, taken, to, "2027-05-24")).toBeDefined();
    expect(choosePlace(whole, taken, "2027-05-16", "2027-05-24")).toBeUndefined();
  });

  it("puts a second bed guest in the room that is already shared", () => {
    const place = choosePlace(
      space("enso-ground-bed"),
      [takes("enso-ground-2-a")],
      from,
      to,
    );
    expect(place?.beds).toEqual(["enso-ground-2-b"]);
  });

  it("finds the next dates that fit", () => {
    const whole = space("marigold-whole");
    expect(nextFree(whole, [takes("marigold-master-a")], from, 7, "2027-05-01"))
      .toBe(to);
    expect(nextFree(space("enso-first-bed"), [], "2027-03-01", 7, "2027-02-01"))
      .toBe("2027-05-01");
  });
});

describe("prices", () => {
  it.each([
    ["marigold-standard-bed", 7, 5, 1_249_500],
    ["marigold-master-bed", 7, 5, 1_543_500],
    ["marigold-standard-room", 7, 5, 2_499_000],
    ["marigold-master-room", 7, 5, 3_087_000],
    ["marigold-whole", 7, 5, 5_439_000],
    ["enso-ground-floor", 7, 18, 6_690_600],
    ["enso-whole", 10, 18, 22_420_000],
  ])("%s for %i nights has %i%% GST", (id, nights, percent, total) => {
    const departure = new Date(Date.UTC(2027, 4, 10 + nights))
      .toISOString()
      .slice(0, 10);
    const price = quote(space(id), from, departure);
    expect(price).toMatchObject({ nights, gstPercent: percent, total });
    expect(price.subtotal + price.gst).toBe(total);
  });
});

describe("refunds", () => {
  it.each([
    ["2027-04-10", 100],
    ["2027-04-11", 50],
    ["2027-04-26", 50],
    ["2027-04-27", 0],
    ["2027-05-10", 0],
  ])("cancelling on %s refunds %i%%", (today, percent) => {
    expect(refundPercent(from, today)).toBe(percent);
  });

  it("uses the last day of a shorter month", () => {
    expect(refundPercent("2027-03-31", "2027-02-28")).toBe(100);
    expect(refundPercent("2027-03-31", "2027-03-01")).toBe(50);
  });

  it("matches the published terms", () => {
    expect(cancellationTerms.map(({ when }) => when)).toEqual([
      "Up to 1 month before",
      "Up to 2 weeks before",
      "Within 2 weeks of your stay",
    ]);
  });
});

it("knows the day in India", () => {
  expect(todayInIndia(new Date("2027-01-14T18:29:00Z"))).toBe("2027-01-14");
  expect(todayInIndia(new Date("2027-01-14T18:30:00Z"))).toBe("2027-01-15");
});

it.each([
  ["2027-01-10", "2027-01-20", "arrival"],
  ["2027-08-10", "2027-08-20", "arrival"],
  ["2027-02-01", "2027-02-07", "departure"],
  ["2027-02-01", "2027-06-01", "departure"],
  ["2027-02-01", "", "departure"],
])("refuses %s to %s", (arrival, departure, field) => {
  expect(Object.keys(dateErrors(arrival, departure, "2027-01-10"))).toEqual([
    field,
  ]);
});

describe("booking form", () => {
  const good = {
    arrival: from,
    departure: to,
    space: "marigold-standard-bed",
    women: "1",
    name: "Asha",
    email: "asha@example.com",
    phone: "+91 98765 43210",
    womenOnly: "yes",
    terms: "yes",
  };
  const errors = (changes: Record<string, string>, isTest = false) => {
    const form = new FormData();
    for (const [name, value] of Object.entries({ ...good, ...changes })) {
      form.set(name, value);
    }
    const result = readBooking(form, "2027-02-01", isTest);
    return result.ok ? [] : Object.keys(result.errors);
  };

  it("accepts a complete booking", () => expect(errors({})).toEqual([]));

  it("asks for both the terms and the test to be ticked in a test", () => {
    expect(errors({ test: "yes" }, true)).toEqual([]);
    expect(errors({}, true)).toEqual(["test"]);
    expect(errors({ test: "yes", terms: "" }, true)).toEqual(["terms"]);
  });

  it.each([
    [{ women: "2" }, "space"],
    [{ space: "villa" }, "space"],
    // Sold until the two bedrooms had their own prices.
    [{ space: "marigold-bed" }, "space"],
    [
      { space: "enso-first-bed", arrival: "2027-04-28", departure: "2027-05-08" },
      "space",
    ],
    [{ name: " " }, "name"],
    [{ email: "asha@" }, "email"],
    [{ phone: "98765 43210" }, "phone"],
    [{ womenOnly: "" }, "womenOnly"],
    [{ terms: "" }, "terms"],
  ])("refuses %o", (changes, field) => {
    expect(errors(changes)).toEqual([field]);
  });
});
