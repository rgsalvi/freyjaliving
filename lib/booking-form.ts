import { spaces, type Space } from "@/content/booking";
import { isEmail } from "./enquiry";
import { phoneProblem, readPhone } from "./phone";
import { dateErrors } from "./stays";

export type BookingField =
  | "arrival"
  | "departure"
  | "women"
  | "space"
  | "name"
  | "email"
  | "phone"
  | "message"
  | "womenOnly"
  | "terms"
  | "test";

export type BookingErrors = Partial<Record<BookingField, string>>;

export type BookingRequest = {
  space: Space;
  arrival: string;
  departure: string;
  guest: {
    women: number;
    name: string;
    email: string;
    phone: string;
    message: string;
  };
};

export function readBooking(
  form: FormData,
  today: string,
  /** Whether she also has to say she knows it isn't a real booking. */
  isTest = false,
): { ok: true; request: BookingRequest } | { ok: false; errors: BookingErrors } {
  const text = (name: string, max: number) =>
    String(form.get(name) ?? "")
      .trim()
      .slice(0, max);
  const arrival = text("arrival", 10);
  const departure = text("departure", 10);
  const space = spaces.find(({ id }) => id === form.get("space"));
  const women = Number(form.get("women"));
  const name = text("name", 120).replace(/\s+/g, " ");
  const email = text("email", 200);
  const phone = readPhone(text("phone", 40), form.get("phoneCountry"));
  const errors: BookingErrors = dateErrors(arrival, departure, today);

  if (!Number.isInteger(women) || women < 1) {
    errors.women = "Choose how many women are coming.";
  }
  if (!space) {
    errors.space = "Choose the space you would like.";
  } else if (women > space.maxGuests) {
    errors.space = `This space is for up to ${space.maxGuests}. Choose a larger one.`;
  } else if (!errors.arrival && arrival < space.opening.earliestArrival) {
    errors.space = `This space opens on ${space.opening.date}. Choose another, or later dates.`;
  }
  if (!name) errors.name = "Tell us your name.";
  if (!isEmail(email)) {
    errors.email = "Enter your full email address. We’ll send your booking there.";
  }
  if (!phone) errors.phone = phoneProblem;
  if (form.get("womenOnly") !== "yes") {
    errors.womenOnly = "Confirm that everyone in your group is a woman.";
  }
  if (form.get("terms") !== "yes") {
    errors.terms = "Please read these, then tick to go on.";
  }
  if (isTest && form.get("test") !== "yes") {
    errors.test = "Please tick this to go on.";
  }

  if (Object.keys(errors).length || !space || !phone) return { ok: false, errors };
  return {
    ok: true,
    request: {
      space,
      arrival,
      departure,
      guest: { women, name, email, phone, message: text("message", 2000) },
    },
  };
}
