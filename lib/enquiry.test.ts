import { describe, expect, it } from "vitest";
import { apartment, homes, stayOption, villa } from "@/content/homes";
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
  home: "siolim-apartment",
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
      enquiry: { home: apartment, women: 1, arrival: undefined },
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
    [{ arrival: "2027-01-09" }, "arrival"],
    [{ arrival: "2027-02-30" }, "arrival"],
    [{ departure: "2027-02-01" }, "arrival"],
    [{ arrival: "2027-02-01", departure: "2027-02-01" }, "departure"],
    [{ arrival: "2027-02-01", departure: "2027-02-07" }, "departure"],
    [{ women: "5" }, "women"],
    [{ women: "2" }, "stay"],
    [{ stay: "villa" }, "stay"],
    [{ home: "hotel" }, "home"],
    [{ home: "siolim-villa", women: "3", stay: "room" }, "stay"],
    [{ home: "siolim-villa", arrival: "2027-01-31" }, "arrival"],
    [{ womenOnly: "" }, "womenOnly"],
  ])("refuses %o", (changes, field) => {
    expect(errorsFor(changes)).toEqual([field]);
  });
});

it("refuses arrivals before the home opens", () => {
  const early = form({ ...stay, arrival: "2026-12-30" });
  expect(readEnquiry(early, "2026-12-23")).toMatchObject({
    ok: false,
    errors: { arrival: "The apartment opens in January 2027. Choose a date from then on." },
  });
});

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
    form({ ...stay, home: "siolim-villa", women: "2", stay: "room", arrival: "2027-02-01" }),
    today,
  );
  expect(result.ok && enquiryEmail(result.enquiry).text).toContain(
    "Home: The Siolim villa",
  );
});

it("limits each way of staying to the women it can hold", () => {
  const fits = (type: string, women: number) =>
    capacityProblem(stayOption(apartment, type)!, women) === null;
  expect([fits("bed", 1), fits("bed", 2)]).toEqual([true, false]);
  expect([fits("room", 2), fits("room", 3)]).toEqual([true, false]);
  expect(fits("whole", 4)).toBe(true);
});

it("has room for up to four women in every home", () => {
  expect(homes).toContain(villa);
  for (const home of homes) {
    expect(home.stayOptions.some((option) => option.maxGuests >= 4)).toBe(true);
  }
});

it("counts days across the end of a month", () => {
  expect(addDays("2027-02-26", 3)).toBe("2027-03-01");
});
