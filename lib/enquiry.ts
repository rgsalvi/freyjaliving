import {
  isStayType,
  minimumNights,
  opening,
  stayOption,
  type StayType,
} from "@/content/homes";

export type EnquiryField =
  | "name"
  | "contact"
  | "arrival"
  | "departure"
  | "women"
  | "stay"
  | "message"
  | "womenOnly";

export type Enquiry = {
  kind: "stay" | "question";
  name: string;
  contact: string;
  arrival?: string;
  departure?: string;
  women?: number;
  stay?: StayType;
  message?: string;
};

export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

type Result =
  | { ok: true; enquiry: Enquiry }
  | { ok: false; errors: EnquiryErrors };

const DAY = 24 * 60 * 60 * 1000;

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPhone(value: string) {
  return (
    /^[+\d\s().-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ""))
  );
}

/** Returns the date in milliseconds, or null if it is not a real date. */
export function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(time)) return null;
  return new Date(time).toISOString().startsWith(value) ? time : null;
}

export function addDays(date: string, days: number) {
  const time = parseDate(date);
  return time === null
    ? ""
    : new Date(time + days * DAY).toISOString().slice(0, 10);
}

export function nightsBetween(arrival: string, departure: string) {
  const from = parseDate(arrival);
  const to = parseDate(departure);
  return from === null || to === null ? null : Math.round((to - from) / DAY);
}

/** Explains why a stay is too short, or returns null. */
export function lengthProblem(arrival: string, departure: string) {
  const nights = nightsBetween(arrival, departure);
  if (nights === null || nights >= minimumNights) return null;
  return nights < 1
    ? "Choose a date after you arrive."
    : `Stays are ${minimumNights} nights or longer. Choose a later date.`;
}

/** Explains why a stay type cannot hold this many women, or returns null. */
export function capacityProblem(stay: StayType, women: number) {
  const { maxGuests } = stayOption(stay);
  if (women <= maxGuests) return null;
  return stay === "bed"
    ? "A bed is for one woman. Choose a room or the apartment instead."
    : "A room sleeps two. Choose the apartment for three or four.";
}

export function readEnquiry(form: FormData, today: string): Result {
  const text = (name: string, max: number) =>
    String(form.get(name) ?? "")
      .trim()
      .slice(0, max);

  const errors: EnquiryErrors = {};
  const kind = form.get("kind") === "stay" ? "stay" : "question";
  const name = text("name", 120).replace(/\s+/g, " ");
  const contact = text("contact", 200);
  const message = text("message", 3000);

  if (!name) errors.name = "Tell us your name.";
  if (!contact) {
    errors.contact = "Add an email address or phone number so we can reply.";
  } else if (!isEmail(contact) && !isPhone(contact)) {
    errors.contact =
      "Check this. It needs to be a full email address, or a phone number with its country code.";
  }

  if (kind === "question") {
    if (!message) errors.message = "Write your question here.";
    return Object.keys(errors).length
      ? { ok: false, errors }
      : { ok: true, enquiry: { kind, name, contact, message } };
  }

  const arrival = text("arrival", 10);
  const departure = text("departure", 10);
  const women = Number(form.get("women"));
  const stay = form.get("stay");

  if (arrival && parseDate(arrival) === null) {
    errors.arrival = "Enter a full date.";
  } else if (arrival && arrival < opening.earliestArrival) {
    errors.arrival = `We open in ${opening.month}. Choose a date from then on.`;
  } else if (arrival && arrival < today) {
    errors.arrival = "Choose today or a later date.";
  }
  if (departure) {
    const problem = lengthProblem(arrival, departure);
    if (parseDate(departure) === null) {
      errors.departure = "Enter a full date.";
    } else if (!arrival) {
      errors.arrival = "Add an arrival date, or clear the departure date.";
    } else if (problem) {
      errors.departure = problem;
    }
  }
  if (!Number.isInteger(women) || women < 1 || women > 4) {
    errors.women = "Choose between one and four women.";
  }
  if (!isStayType(stay)) {
    errors.stay = "Choose a bed, a room or the apartment.";
  } else if (!errors.women) {
    const problem = capacityProblem(stay, women);
    if (problem) errors.stay = problem;
  }
  if (form.get("womenOnly") !== "yes") {
    errors.womenOnly = "Confirm that everyone in your group is a woman.";
  }

  if (Object.keys(errors).length || !isStayType(stay)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    enquiry: {
      kind,
      name,
      contact,
      women,
      stay,
      arrival: arrival || undefined,
      departure: departure || undefined,
      message: message || undefined,
    },
  };
}

export function enquiryEmail(enquiry: Enquiry) {
  const lines = [`Name: ${enquiry.name}`, `Contact: ${enquiry.contact}`];
  if (enquiry.kind === "stay" && enquiry.stay) {
    lines.push(
      `Space: ${stayOption(enquiry.stay).name}`,
      `Women: ${enquiry.women}`,
      `Arrival: ${enquiry.arrival ?? "Not decided"}`,
      `Departure: ${enquiry.departure ?? "Not decided"}`,
    );
  }
  if (enquiry.message) lines.push("", enquiry.message);
  lines.push("", "This is an enquiry. No space has been reserved.");
  return {
    subject:
      enquiry.kind === "stay"
        ? `Stay enquiry from ${enquiry.name}`
        : `Question from ${enquiry.name}`,
    text: lines.join("\n"),
  };
}
