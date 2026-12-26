import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/min";
import { countries, homeCountry } from "@/content/countries";

/** Marks that come along when a number is copied from WhatsApp or a contact. */
const invisible = /[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

/**
 * Turns a phone number into one that can always be tapped to call, such as
 * "+91 98765 43210". She may have typed the code as well as choosing it, with or
 * without the "+", or started with a 0. Returns null if it can't be a number.
 */
export function readPhone(typed: string, chosen: unknown = homeCountry) {
  const phone = typed
    .replace(invisible, "")
    .trim()
    .replace(/^\(?\+\s*(\d*)\)?/, "+$1");
  const country = (countries.find(({ id }) => id === chosen)?.id ??
    homeCountry) as CountryCode;
  const readings = [
    phone,
    // The code without its "+", or a "+" without any code.
    phone.startsWith("+") ? phone.slice(1) : `+${phone}`,
  ]
    .map((text) =>
      parsePhoneNumberFromString(text, {
        defaultCountry: country,
        extract: false,
      }),
    )
    .filter((number) => number !== undefined);
  const number =
    readings.find((reading) => reading.isValid()) ??
    readings.find((reading) => reading.isPossible());
  if (!number) return null;
  number.ext = undefined;
  return number.formatInternational();
}

export const phoneProblem =
  "Check this number, and that the country code beside it is yours.";

/** The address behind a "Call" button. */
export const callLink = (phone: string) =>
  `tel:${(readPhone(phone) ?? phone).replace(/[^+\d]/g, "")}`;

export const whatsappChat = (phone: string) =>
  `https://wa.me/${(readPhone(phone) ?? phone).replace(/\D/g, "")}`;
