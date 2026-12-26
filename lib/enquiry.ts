import {
  findHome,
  homes,
  maxWomen,
  minimumNights,
  stayOption,
  type Home,
  type StayOption,
} from "@/content/homes";
import { phoneProblem, readPhone } from "./phone";
import { hasLink, looksLikeSpam } from "./spam";

export type EnquiryField =
  | "name"
  | "email"
  | "phone"
  | "home"
  | "arrival"
  | "departure"
  | "women"
  | "stay"
  | "message"
  | "womenOnly";

export type Enquiry = {
  kind: "stay" | "question";
  name: string;
  email?: string;
  phone?: string;
  arrival?: string;
  departure?: string;
  women?: number;
  home?: Home;
  stay?: StayOption;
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

/** The first day a guest can arrive for this way of staying. */
export function earliestArrival(home: Home, stay?: StayOption) {
  return (stay?.opening ?? home.opening).earliestArrival;
}

export function openingProblem(home: Home, stay?: StayOption) {
  const { subject, when } = stay?.opening ?? {
    subject: home.name,
    when: home.opening.when,
  };
  return `${subject} opens ${when}. Choose a date from then on.`;
}

/** Explains why a stay is too short, or returns null. */
export function lengthProblem(arrival: string, departure: string) {
  const nights = nightsBetween(arrival, departure);
  if (nights === null || nights >= minimumNights) return null;
  return nights < 1
    ? "Choose a date after you arrive."
    : `Stays are ${minimumNights} nights or longer. Choose a later date.`;
}

/** Explains why a way of staying cannot hold this many women, or returns null. */
export function capacityProblem(stay: StayOption, women: number) {
  return women <= stay.maxGuests ? null : stay.tooMany;
}

export function readEnquiry(form: FormData, today: string): Result {
  const text = (name: string, max: number) =>
    String(form.get(name) ?? "")
      .trim()
      .slice(0, max);

  const errors: EnquiryErrors = {};
  const kind = form.get("kind") === "stay" ? "stay" : "question";
  const name = text("name", 120).replace(/\s+/g, " ");
  const email = text("email", 200) || undefined;
  const typedPhone = text("phone", 40);
  const phone = readPhone(typedPhone, form.get("phoneCountry")) ?? undefined;
  const message = text("message", 3000);

  if (!name) errors.name = "Tell us your name.";
  else if (hasLink(name)) {
    errors.name = "Write just your name here, without a web address.";
  }
  if (!email && !typedPhone) {
    errors.email = "Add an email address or phone number so we can reply.";
  } else if (email && !isEmail(email)) {
    errors.email = "Check this. It needs to be a full email address.";
  }
  if (typedPhone && !phone) errors.phone = phoneProblem;

  if (kind === "question") {
    if (!message) errors.message = "Write your question here.";
    return Object.keys(errors).length
      ? { ok: false, errors }
      : { ok: true, enquiry: { kind, name, email, phone, message } };
  }

  const arrival = text("arrival", 10);
  const departure = text("departure", 10);
  const women = Number(form.get("women"));
  const home = findHome(form.get("home"));
  const stay = home && stayOption(home, form.get("stay"));

  if (!home) errors.home = "Choose Marigold or Enso Villa.";
  if (arrival && parseDate(arrival) === null) {
    errors.arrival = "Enter a full date.";
  } else if (home && arrival && arrival < earliestArrival(home, stay)) {
    errors.arrival = openingProblem(home, stay);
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
  const most = Math.max(...(home ? [home] : homes).map(maxWomen));
  if (!Number.isInteger(women) || women < 1 || women > most) {
    errors.women = `Choose between 1 and ${most} women.`;
  }
  if (home && !stay) {
    errors.stay = "Choose the space you would like.";
  } else if (stay && !errors.women) {
    const problem = capacityProblem(stay, women);
    if (problem) errors.stay = problem;
  }
  if (form.get("womenOnly") !== "yes") {
    errors.womenOnly = "Confirm that everyone in your group is a woman.";
  }

  if (Object.keys(errors).length || !home || !stay) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    enquiry: {
      kind,
      name,
      email,
      phone,
      women,
      home,
      stay,
      arrival: arrival || undefined,
      departure: departure || undefined,
      message: message || undefined,
    },
  };
}

/** What she wrote, for sending another way if the form can't deliver it. */
export function writtenText(form: FormData, today: string) {
  const result = readEnquiry(form, today);
  if (result.ok) return enquiryEmail(result.enquiry).text;
  return ["name", "email", "phone", "message"]
    .map((field) => String(form.get(field) ?? "").trim())
    .filter(Boolean)
    .join("\n");
}

/** The earliest "today" anywhere, so no visitor's own date is refused. */
export const earliestToday = () =>
  new Date(Date.now() - DAY / 2).toISOString().slice(0, 10);

/** What she asked for, if she told us about a stay. */
export const stayDetails = (enquiry: Enquiry): [string, string][] =>
  enquiry.home && enquiry.stay
    ? [
        ["Home", enquiry.home.name],
        ["Space", enquiry.stay.name],
        ["Women", String(enquiry.women)],
        ["Arrival", enquiry.arrival ?? "Not decided"],
        ["Departure", enquiry.departure ?? "Not decided"],
      ]
    : [];

export function enquiryEmail(enquiry: Enquiry) {
  const lines = [`Name: ${enquiry.name}`];
  if (enquiry.email) lines.push(`Email: ${enquiry.email}`);
  if (enquiry.phone) lines.push(`Phone: ${enquiry.phone}`);
  lines.push(...stayDetails(enquiry).map((detail) => detail.join(": ")));
  if (enquiry.message) lines.push("", enquiry.message);
  lines.push("", "This is an enquiry. No space has been reserved.");
  const subject =
    enquiry.kind === "stay"
      ? `Stay enquiry from ${enquiry.name}`
      : `Question from ${enquiry.name}`;
  return {
    // The inbox can filter on these words, so keep them the same.
    subject: looksLikeSpam(enquiry.message)
      ? `Possible spam: ${subject}`
      : subject,
    text: lines.join("\n"),
  };
}
