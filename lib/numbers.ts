import { beds, spaces } from "@/content/booking";
import { homes, type Home } from "@/content/homes";
import type { Booking } from "./bookings";
import { addDays, nightsBetween } from "./enquiry";

/** Three calendar months, such as "2027-1" for January to March 2027. */
export type Quarter = {
  id: string;
  label: string;
  start: string;
  /** The first day after it. */
  end: string;
  months: { label: string; start: string; end: string }[];
};

/** What the bookings can't tell us, added by hand. Costs are in rupees. */
export type QuarterNotes = {
  /** By home. Left out until it's known, which is different from 0. */
  costs: Record<string, number>;
  shared_cost: number | null;
  sent_by_friends: number | null;
  loved: string;
  missed: string;
  next: string;
};

export const noNotes: QuarterNotes = {
  costs: {},
  shared_cost: null,
  sent_by_friends: null,
  loved: "",
  missed: "",
  next: "",
};

const monthName = (date: string) =>
  new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

/** `count` quarters are counted from the year 0, so they can be added to. */
function quarterAt(count: number): Quarter {
  const firstOfMonth = (month: number) =>
    new Date(Date.UTC(Math.floor(count / 4), (count % 4) * 3 + month, 1))
      .toISOString()
      .slice(0, 10);
  const months = [0, 1, 2].map((month) => ({
    label: monthName(firstOfMonth(month)),
    start: firstOfMonth(month),
    end: firstOfMonth(month + 1),
  }));
  const year = Math.floor(count / 4);
  return {
    id: `${year}-${(count % 4) + 1}`,
    label: `${months[0].label} to ${months[2].label} ${year}`,
    start: months[0].start,
    end: months[2].end,
    months,
  };
}

const countOf = (date: string) =>
  Number(date.slice(0, 4)) * 4 + Math.floor((Number(date.slice(5, 7)) - 1) / 3);

export const quarterOf = (date: string) => quarterAt(countOf(date));

const firstQuarter = Math.min(
  ...homes.map((home) => countOf(home.opening.earliestArrival)),
);

/**
 * The quarter asked for, and the ones either side. Runs from the first home's
 * opening to as far ahead as guests can book.
 */
export function chooseQuarter(id: unknown, today: string) {
  const now = Math.max(countOf(today), firstQuarter);
  const last = now + 2;
  const [, year, number] =
    typeof id === "string" ? (id.match(/^(\d{4})-([1-4])$/) ?? []) : [];
  const asked = year ? Number(year) * 4 + Number(number) - 1 : now;
  const count = Math.min(Math.max(asked, firstQuarter), last);
  return {
    quarter: quarterAt(count),
    earlier: count > firstQuarter ? quarterAt(count - 1) : null,
    later: count < last ? quarterAt(count + 1) : null,
  };
}

/** The day each bed can first be slept in. */
const bedOpening = new Map(
  beds.map(({ id }) => [
    id,
    spaces.find(
      (space) =>
        space.stay === "bed" &&
        space.places.some((place) => place.beds.includes(id)),
    )!.opening.earliestArrival,
  ]),
);

export type Occupancy = {
  /** Bed nights that could be booked: the bed's home is open, and it isn't closed. */
  open: number;
  booked: number;
};

function occupancy(
  home: Home,
  bookings: Booking[],
  start: string,
  end: string,
): Occupancy {
  const result = { open: 0, booked: 0 };
  for (const { id } of beds.filter((bed) => bed.home === home)) {
    const opens = bedOpening.get(id)!;
    const stays = bookings.filter((booking) => booking.beds.includes(id));
    for (
      let night = opens > start ? opens : start;
      night < end;
      night = addDays(night, 1)
    ) {
      const tonight = stays.filter(
        ({ arrival, departure }) => arrival <= night && departure > night,
      );
      // Counted once, because test bookings can share a bed.
      const isBooked = tonight.some(({ status }) => status === "confirmed");
      if (isBooked) result.booked++;
      if (isBooked || !tonight.some(({ status }) => status === "blocked")) {
        result.open++;
      }
    }
  }
  return result;
}

/** What Freyja keeps from a booking, in paise and before GST. */
function kept(booking: Booking) {
  if (!booking.payment_id) {
    return booking.status === "confirmed" ? (booking.agreed ?? 0) : 0;
  }
  if (!booking.total) return 0;
  return booking.subtotal * (1 - booking.refund_amount / booking.total);
}

/** Spread evenly over the nights, so a stay across two quarters counts in both. */
function income(booking: Booking, { start, end }: Quarter) {
  const from = booking.arrival > start ? booking.arrival : start;
  const to = booking.departure < end ? booking.departure : end;
  const inside = Math.max(nightsBetween(from, to)!, 0);
  return (
    (kept(booking) * inside) / nightsBetween(booking.arrival, booking.departure)!
  );
}

/** The same guest, by email address or the last ten digits of her phone. */
function isSameGuest(one: Booking, other: Booking) {
  const email = (booking: Booking) => booking.email?.trim().toLowerCase();
  const phone = (booking: Booking) => {
    const digits = booking.phone?.replace(/\D/g, "") ?? "";
    return digits.length >= 8 ? digits.slice(-10) : undefined;
  };
  return (
    (Boolean(email(one)) && email(one) === email(other)) ||
    (Boolean(phone(one)) && phone(one) === phone(other))
  );
}

const homeOf = (booking: Booking) =>
  beds.find(({ id }) => id === booking.beds[0])?.home;

export type HomeNumbers = {
  home: Home;
  full: Occupancy;
  months: (Occupancy & { label: string })[];
  /** In paise, before GST and after refunds. */
  income: number;
  /** In paise. Null until they've been added. */
  ownCost: number | null;
  sharedCost: number | null;
};

export type Numbers = {
  homes: HomeNumbers[];
  women: number;
  stays: number;
  averageNights: number;
  cameBack: number;
  /** Stays added by hand, without what was agreed for them. */
  noAmount: Booking[];
};

/** `bookings` is every booking up to the end of the quarter, in any state. */
export function quarterNumbers(
  quarter: Quarter,
  bookings: Booking[],
  notes: QuarterNotes = noNotes,
): Numbers {
  const { start, end } = quarter;
  const confirmed = bookings.filter(({ status }) => status === "confirmed");
  const arrived = confirmed.filter(
    ({ arrival }) => arrival >= start && arrival < end,
  );

  const returning: Booking[] = [];
  for (const stay of arrived) {
    // Staying on without a break isn't coming back.
    const isBack = confirmed.some(
      (past) => past.departure < stay.arrival && isSameGuest(past, stay),
    );
    if (isBack && !returning.some((other) => isSameGuest(other, stay))) {
      returning.push(stay);
    }
  }

  const open = homes
    .map((home) => ({ home, full: occupancy(home, bookings, start, end) }))
    .filter(({ home }) => home.opening.earliestArrival < end);
  const allOpen = open.reduce((sum, { full }) => sum + full.open, 0);

  return {
    homes: open.map(({ home, full }) => ({
      home,
      full,
      months: quarter.months.map((month) => ({
        label: month.label,
        ...occupancy(home, bookings, month.start, month.end),
      })),
      income: Math.round(
        bookings
          .filter((booking) => homeOf(booking) === home)
          .reduce((sum, booking) => sum + income(booking, quarter), 0),
      ),
      ownCost:
        notes.costs[home.slug] === undefined
          ? null
          : notes.costs[home.slug] * 100,
      sharedCost:
        notes.shared_cost === null
          ? null
          : allOpen
            ? Math.round((notes.shared_cost * 100 * full.open) / allOpen)
            : 0,
    })),
    women: arrived.reduce(
      (sum, booking) => sum + (booking.women ?? booking.beds.length),
      0,
    ),
    stays: arrived.length,
    averageNights: arrived.length
      ? arrived.reduce(
          (sum, stay) => sum + nightsBetween(stay.arrival, stay.departure)!,
          0,
        ) / arrived.length
      : 0,
    cameBack: returning.length,
    noAmount: confirmed.filter(
      ({ payment_id, agreed, departure }) =>
        !payment_id && agreed === null && departure > start,
    ),
  };
}

/** Null when no night could be booked. */
export const percentFull = ({ open, booked }: Occupancy) =>
  open ? Math.round((booked / open) * 100) : null;

/** What's left after costs, in paise, or null until every cost is in. */
export const leftOver = ({ income, ownCost, sharedCost }: HomeNumbers) =>
  ownCost === null || sharedCost === null
    ? null
    : income - ownCost - sharedCost;

const count = (amount: number, one: string, many: string) =>
  `${amount} ${amount === 1 ? one : many}`;

/**
 * The letter to Friends of Freyja. It has no guests' names and no amounts of
 * money, only whether each home covered its costs.
 */
export function updateText(
  quarter: Quarter,
  numbers: Numbers,
  before: Numbers | null,
  notes: QuarterNotes,
) {
  const full = numbers.homes.flatMap((item) => {
    const now = percentFull(item.full);
    if (now === null) return [];
    const last = before?.homes.find(({ home }) => home === item.home);
    const then = last ? percentFull(last.full) : null;
    const opened = item.home.opening;
    const context =
      opened.earliestArrival > quarter.start
        ? `, since we opened ${opened.when}`
        : then === null
          ? ""
          : now === then
            ? ", the same as last time"
            : `, ${now > then ? "up" : "down"} from ${then}% last time`;
    return [`${item.home.name} was ${now}% full${context}.`];
  });

  const came = numbers.women
    ? [
        `${count(numbers.women, "woman", "women")} came to stay, for ${count(Math.round(numbers.averageNights), "night", "nights")} on average.`,
      ]
    : ["Nobody came to stay."];
  if (numbers.cameBack) {
    came.push(
      `${count(numbers.cameBack, "guest", "guests")} had stayed with us before.`,
    );
  }
  if (notes.sent_by_friends) {
    came.push(
      `A friend sent ${notes.sent_by_friends} of them to us.`,
    );
  }

  const paid = numbers.homes.flatMap((item) => {
    const left = leftOver(item);
    if (left === null) return [];
    if (left >= 0) return [`${item.home.name} paid its own way.`];
    const costs = item.income - left;
    return [
      `${item.home.name} didn’t pay its own way yet. It covered ${Math.floor((item.income / costs) * 100)}% of its costs.`,
    ];
  });

  const parts: [string, string][] = [
    ["How full we were", full.join("\n")],
    ["Who came", came.join(" ")],
    ["Paying our way", paid.join("\n")],
    ["What guests loved", notes.loved],
    ["What we got wrong", notes.missed],
    ["What’s next", notes.next],
  ];
  return [
    `Friends of Freyja\n${quarter.label}`,
    ...parts
      .filter(([, text]) => text)
      .map(([title, text]) => `${title}\n${text}`),
    "Tell us what you’d do better. We’re here for it.",
  ].join("\n\n");
}

/** What's missing before the letter is ready, in the order to deal with it. */
export function stillToAdd(
  quarter: Quarter,
  numbers: Numbers,
  notes: QuarterNotes,
  today: string,
) {
  const missing: string[] = [];
  if (today < quarter.end) {
    missing.push("The quarter isn’t over, so these numbers will change.");
  }
  if (numbers.noAmount.length) {
    missing.push(
      `No amount is recorded for ${numbers.noAmount.map(({ reference }) => reference).join(", ")}. Add it under “Change or cancel” on your bookings page, or 0 if the stay was free.`,
    );
  }
  if (numbers.homes.some((item) => leftOver(item) === null)) {
    missing.push("Add every cost, to say whether each home pays its own way.");
  }
  if (!notes.loved) missing.push("Say what guests loved.");
  if (!notes.missed) missing.push("Say what we got wrong.");
  return missing;
}
