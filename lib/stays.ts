import {
  furthestArrivalDays,
  gstRates,
  longestStayNights,
  type Place,
  type Space,
} from "@/content/booking";
import { addDays, lengthProblem, nightsBetween, parseDate } from "./enquiry";

/** Beds that are already spoken for, from the arrival date up to the departure date. */
export type Taken = { beds: string[]; arrival: string; departure: string };

export type Quote = {
  nights: number;
  /** All amounts are in paise. */
  perNight: number;
  subtotal: number;
  gstPercent: number;
  gst: number;
  total: number;
};

export function todayInIndia(now = new Date()) {
  return new Date(now.getTime() + 5.5 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDate(date)!);
}

export function money(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: paise % 100 ? 2 : 0,
  })}`;
}

export function quote(space: Space, arrival: string, departure: string): Quote {
  const nights = nightsBetween(arrival, departure)!;
  const { percent } = gstRates.find(({ upTo }) => space.perNight <= upTo)!;
  const subtotal = space.perNight * 100 * nights;
  const gst = Math.round((subtotal * percent) / 100);
  return {
    nights,
    perNight: space.perNight * 100,
    subtotal,
    gstPercent: percent,
    gst,
    total: subtotal + gst,
  };
}

function overlaps(taken: Taken, bed: string, arrival: string, departure: string) {
  return (
    taken.beds.includes(bed) &&
    taken.arrival < departure &&
    taken.departure > arrival
  );
}

export function isFree(
  bedsWanted: string[],
  taken: Taken[],
  arrival: string,
  departure: string,
) {
  return !bedsWanted.some((bed) =>
    taken.some((stay) => overlaps(stay, bed, arrival, departure)),
  );
}

/**
 * Chooses which free bed, room or floor to give a guest. Someone booking a bed
 * goes into a room that is already shared, which keeps whole rooms free to sell.
 */
export function choosePlace(
  space: Space,
  taken: Taken[],
  arrival: string,
  departure: string,
): Place | undefined {
  const free = space.places.filter((place) =>
    isFree(place.beds, taken, arrival, departure),
  );
  if (space.stay !== "bed") return free[0];
  const roomOf = (bed: string) => bed.slice(0, -2);
  return (
    free.find(({ beds: [bed] }) =>
      taken.some(
        (stay) =>
          stay.arrival < departure &&
          stay.departure > arrival &&
          stay.beds.some((other) => roomOf(other) === roomOf(bed)),
      ),
    ) ?? free[0]
  );
}

/** The first later day on which a stay of the same length would fit. */
export function nextFree(
  space: Space,
  taken: Taken[],
  arrival: string,
  nights: number,
  today: string,
) {
  const last = addDays(today, furthestArrivalDays);
  const first = earliestDay(space, today);
  let day = arrival < first ? first : addDays(arrival, 1);
  for (; day <= last; day = addDays(day, 1)) {
    if (choosePlace(space, taken, day, addDays(day, nights))) return day;
  }
  return null;
}

/** Bookings close the day before arrival, so the team has time to prepare. */
function earliestDay(space: Space, today: string) {
  const tomorrow = addDays(today, 1);
  const opens = space.opening.earliestArrival;
  return opens > tomorrow ? opens : tomorrow;
}

export type DateErrors = { arrival?: string; departure?: string };

/** Checks everything about the dates except which space they are for. */
export function dateErrors(
  arrival: string,
  departure: string,
  today: string,
): DateErrors {
  if (parseDate(arrival) === null) {
    return { arrival: "Choose the day you arrive." };
  }
  if (arrival <= today) {
    return {
      arrival:
        "Choose tomorrow or a later date. To arrive sooner, please message us.",
    };
  }
  if (arrival > addDays(today, furthestArrivalDays)) {
    return {
      arrival: `You can book up to ${formatDate(addDays(today, furthestArrivalDays))}. For later dates, please message us.`,
    };
  }
  if (parseDate(departure) === null) {
    return { departure: "Choose the day you leave." };
  }
  const problem = lengthProblem(arrival, departure);
  if (problem) return { departure: problem };
  if (nightsBetween(arrival, departure)! > longestStayNights) {
    return {
      departure: `You can book up to ${longestStayNights} nights here. For a longer stay, please message us.`,
    };
  }
  return {};
}

/** The same day one month earlier, or the last day of that month. */
function monthBefore(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 2, Math.min(day, lastDay)))
    .toISOString()
    .slice(0, 10);
}

/** The last days for each refund. Keep in step with cancellationTerms in content/policies.ts. */
export function refundDates(arrival: string) {
  return { full: monthBefore(arrival), half: addDays(arrival, -14) };
}

export function refundPercent(arrival: string, today: string) {
  const { full, half } = refundDates(arrival);
  return today <= full ? 100 : today <= half ? 50 : 0;
}
