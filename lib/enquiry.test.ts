import { describe, expect, it } from "vitest";
import { addDays, capacityProblem, readEnquiry } from "./enquiry";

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
      enquiry: { stay: "bed", women: 1, arrival: undefined },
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
    [{ womenOnly: "" }, "womenOnly"],
  ])("refuses %o", (changes, field) => {
    expect(errorsFor(changes)).toEqual([field]);
  });
});

it("refuses arrivals before the home opens", () => {
  const early = form({ ...stay, arrival: "2026-12-30" });
  expect(readEnquiry(early, "2026-12-23")).toMatchObject({
    ok: false,
    errors: { arrival: expect.stringContaining("We open in") },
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

it("fits one woman to a bed, two to a room and four to the apartment", () => {
  expect(capacityProblem("bed", 1)).toBeNull();
  expect(capacityProblem("room", 2)).toBeNull();
  expect(capacityProblem("room", 3)).not.toBeNull();
  expect(capacityProblem("apartment", 4)).toBeNull();
});

it("counts days across the end of a month", () => {
  expect(addDays("2027-02-26", 3)).toBe("2027-03-01");
});
