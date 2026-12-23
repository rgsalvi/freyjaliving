import { describe, expect, it } from "vitest";
import {
  ensoVilla,
  homes,
  marigold,
  rateText,
  stayOption,
} from "@/content/homes";
import { addDays, capacityProblem, enquiryEmail, readEnquiry } from "./enquiry";

const today = "2027-01-10";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

const stay = {
  kind: "stay",
  name: "Asha",
  contact: "asha@example.com",
  women: "1",
  home: "marigold",
  stay: "bed",
  womenOnly: "yes",
};

function errorsFor(changes: Record<string, string>) {
  const result = readEnquiry(form({ ...stay, ...changes }), today);
  return result.ok ? [] : Object.keys(result.errors);
}

describe("stay enquiries", () => {
  it("accepts an enquiry without dates", () => {
    expect(readEnquiry(form(stay), today)).toMatchObject({
      ok: true,
      enquiry: { home: marigold, women: 1, arrival: undefined },
    });
  });

  it("accepts a phone number and an arrival date with no departure", () => {
    expect(
      errorsFor({ contact: "+91 98765 43210", arrival: "2027-02-01" }),
    ).toEqual([]);
  });

  it("accepts a stay of exactly seven nights", () => {
    expect(
      errorsFor({ arrival: "2027-02-01", departure: "2027-02-08" }),
    ).toEqual([]);
  });

  it.each([
    [{ contact: "asha@" }, "contact"],
    [{ contact: "12345" }, "contact"],
    [{ name: "  " }, "name"],
    [{ arrival: "2027-01-05" }, "arrival"],
    [{ arrival: "2027-02-30" }, "arrival"],
    [{ departure: "2027-02-01" }, "arrival"],
    [{ arrival: "2027-02-01", departure: "2027-02-01" }, "departure"],
    [{ arrival: "2027-02-01", departure: "2027-02-07" }, "departure"],
    [{ women: "5" }, "women"],
    [{ women: "2" }, "stay"],
    [{ stay: "villa" }, "stay"],
    [{ home: "hotel" }, "home"],
    [{ arrival: "2027-01-14" }, "arrival"],
    [{ home: "enso-villa", women: "3", stay: "room" }, "stay"],
    [{ home: "enso-villa", arrival: "2027-02-28" }, "arrival"],
    [{ home: "enso-villa", women: "11", stay: "whole" }, "women"],
    [{ home: "enso-villa", women: "5", stay: "ground-floor" }, "stay"],
    [
      { home: "enso-villa", stay: "first-floor", arrival: "2027-04-30" },
      "arrival",
    ],
    [{ home: "enso-villa", stay: "whole", arrival: "2027-04-30" }, "arrival"],
    [{ stay: "ground-floor" }, "stay"],
    [{ womenOnly: "" }, "womenOnly"],
  ])("refuses %o", (changes, field) => {
    expect(errorsFor(changes)).toEqual([field]);
  });
});

it("refuses arrivals before the home opens", () => {
  const early = form({ ...stay, arrival: "2026-12-30" });
  expect(readEnquiry(early, "2026-12-23")).toMatchObject({
    ok: false,
    errors: {
      arrival: "Marigold opens on 15 January 2027. Choose a date from then on.",
    },
  });
});

it.each([
  ["ground-floor", "4", "2027-03-01"],
  ["first-floor", "6", "2027-05-01"],
  ["whole", "10", "2027-05-01"],
])(
  "accepts a full %s of Enso Villa from its opening day",
  (type, women, arrival) => {
    expect(
      errorsFor({ home: "enso-villa", stay: type, women, arrival }),
    ).toEqual([]);
  },
);

describe("questions", () => {
  it("needs a question but no stay details", () => {
    const base = { kind: "question", name: "Asha", contact: "a@example.com" };
    expect(readEnquiry(form(base), today).ok).toBe(false);
    expect(readEnquiry(form({ ...base, message: "Hello" }), today).ok).toBe(
      true,
    );
  });
});

it("names the home in the email", () => {
  const result = readEnquiry(
    form({
      ...stay,
      home: "enso-villa",
      women: "2",
      stay: "room",
      arrival: "2027-03-01",
    }),
    today,
  );
  expect(result.ok && enquiryEmail(result.enquiry).text).toContain(
    "Home: Enso Villa",
  );
});

it("limits each way of staying to the women it can hold", () => {
  const fits = (type: string, women: number) =>
    capacityProblem(stayOption(marigold, type)!, women) === null;
  expect([fits("bed", 1), fits("bed", 2)]).toEqual([true, false]);
  expect([fits("room", 2), fits("room", 3)]).toEqual([true, false]);
  expect(fits("whole", 4)).toBe(true);
});

it("has room for up to four women in every home", () => {
  expect(homes).toContain(ensoVilla);
  for (const home of homes) {
    expect(home.stayOptions.some((option) => option.maxGuests >= 4)).toBe(true);
  }
});

it("writes out one rate, or two that depend on the space", () => {
  expect(rateText(stayOption(ensoVilla, "whole")!)).toBe("₹19,000 a night");
  expect(rateText(stayOption(marigold, "room")!)).toBe(
    "₹3,800 a night for the standard bedroom, or ₹4,200 for the master bedroom",
  );
});

it("counts days across the end of a month", () => {
  expect(addDays("2027-02-26", 3)).toBe("2027-03-01");
});
