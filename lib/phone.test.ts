import { describe, expect, it } from "vitest";
import { countries, countryTyped } from "@/content/countries";
import { callLink, readPhone, whatsappChat } from "./phone";

describe("phone numbers", () => {
  it.each([
    "98765 43210",
    "098765 43210",
    "9876543210",
    "919876543210",
    "91 98765-43210",
    "+91 98765 43210",
    "+ 91 98765 43210",
    "+919876543210",
    "+91 098765 43210",
    "0091 98765 43210",
    "+9876543210",
    "(+91) 98765 43210",
    "\u202a+91 98765 43210\u202c",
  ])("reads %o as the same Indian number", (typed) => {
    expect(readPhone(typed, "IN")).toBe("+91 98765 43210");
  });

  it.each([
    ["07911 123456", "GB", "+44 7911 123456"],
    ["7911 123456", "GB", "+44 7911 123456"],
    ["+44 7911 123456", "IN", "+44 7911 123456"],
    ["447911123456", "IN", "+44 7911 123456"],
    ["(415) 555-2671", "US", "+1 415 555 2671"],
    ["050 123 4567", "AE", "+971 50 123 4567"],
    ["06 1234 5678", "IT", "+39 06 1234 5678"],
    ["0832 242 0000", "IN", "+91 832 242 0000"],
  ])("reads %o with %s chosen", (typed, country, expected) => {
    expect(readPhone(typed, country)).toBe(expected);
  });

  it.each(["", "12345", "asha@example.com", "call me", "98765"])(
    "refuses %o",
    (typed) => expect(readPhone(typed, "IN")).toBeNull(),
  );

  it("falls back to India if the country is missing or unknown", () => {
    expect(readPhone("98765 43210", null)).toBe("+91 98765 43210");
    expect(readPhone("98765 43210", "XX")).toBe("+91 98765 43210");
  });

  it("makes links that can be tapped, even from an old booking", () => {
    expect(callLink("98765 43210")).toBe("tel:+919876543210");
    expect(whatsappChat("+91 98765 43210")).toBe("https://wa.me/919876543210");
  });
});

describe("the country list", () => {
  it("follows a code that was typed", () => {
    expect(countryTyped("+44 79", "IN")).toBe("GB");
    expect(countryTyped("0044 79", "IN")).toBe("GB");
    expect(countryTyped("+971 50", "IN")).toBe("AE");
    expect(countryTyped("+1 416", "CA")).toBe("CA");
    expect(countryTyped("98765", "IN")).toBe("IN");
    expect(countryTyped("+", "FR")).toBe("FR");
  });

  it("has a working code for every country", () => {
    expect(countries.length).toBeGreaterThan(200);
    for (const { id, code } of countries) {
      expect(countries.map((country) => country.id)).toContain(
        countryTyped(`+${code}`, "IN"),
      );
      expect(id).toMatch(/^[A-Z]{2}$/);
    }
  });
});
