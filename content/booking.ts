import {
  ensoVilla,
  marigold,
  stayOption,
  type Home,
  type StayType,
} from "./homes";

/**
 * GST by the price of one night for the whole space, before GST. The first rate
 * whose limit is not exceeded applies.
 */
export const gstRates = [
  { upTo: 7500, percent: 5 },
  { upTo: Infinity, percent: 18 },
];

/** Printed on receipts as soon as they have a value. */
export const business = {
  legalName: null as string | null,
  gstin: null as string | null,
};

/** How long a space is kept for a guest who is paying. */
export const holdMinutes = 20;

/**
 * How far ahead a stay can begin. Razorpay can't refund a payment more than six
 * months old, so a longer limit could leave a cancelled guest without a refund.
 */
export const furthestArrivalDays = 180;

export const longestStayNights = 90;

type Room = { id: string; name: string };

/** Bed 1 and bed 2 of every bedroom are the smallest things that can be booked. */
const rooms = {
  marigold: [
    { id: "marigold-standard", name: "Standard bedroom" },
    { id: "marigold-master", name: "Master bedroom" },
  ],
  ground: [
    { id: "enso-ground-1", name: "Ground floor, bedroom 1" },
    { id: "enso-ground-2", name: "Ground floor, bedroom 2" },
  ],
  first: [
    { id: "enso-first-1", name: "First floor, bedroom 1" },
    { id: "enso-first-2", name: "First floor, bedroom 2" },
    { id: "enso-first-3", name: "First floor, bedroom 3" },
  ],
} satisfies Record<string, Room[]>;

const bedsIn = (room: Room) => [`${room.id}-a`, `${room.id}-b`];

/** Every bed, in the order the bookings page shows them. */
export const beds = [
  { home: marigold, rooms: rooms.marigold },
  { home: ensoVilla, rooms: [...rooms.ground, ...rooms.first] },
].flatMap(({ home, rooms }) =>
  rooms.flatMap((room) =>
    bedsIn(room).map((id, index) => ({
      id,
      home,
      name: `${room.name}, bed ${index + 1}`,
    })),
  ),
);

/** One particular bed, room, floor or home that would satisfy a booking. */
export type Place = { name: string; beds: string[] };

/** Something a guest can choose and pay for. */
export type Space = {
  id: string;
  home: Home;
  stay: StayType;
  label: string;
  /** In rupees, before GST. */
  perNight: number;
  maxGuests: number;
  summary: string;
  opening: { date: string; earliestArrival: string };
  /** Tried in this order. */
  places: Place[];
};

function space(
  id: string,
  home: Home,
  type: StayType,
  roomsUsed: Room[],
  { rate = 0, opensWith = type }: { rate?: number; opensWith?: StayType } = {},
): Space {
  const option = stayOption(home, type)!;
  const { label, perNight, note } = option.rates[rate];
  const places =
    type === "bed"
      ? roomsUsed.flatMap((room) =>
          bedsIn(room).map((bed, index) => ({
            name: `${room.name}, bed ${index + 1}`,
            beds: [bed],
          })),
        )
      : type === "room"
        ? roomsUsed.map((room) => ({ name: room.name, beds: bedsIn(room) }))
        : [{ name: option.name, beds: roomsUsed.flatMap(bedsIn) }];
  return {
    id,
    home,
    stay: type,
    label,
    perNight,
    maxGuests: option.maxGuests,
    summary: note ?? option.summary,
    opening: stayOption(home, opensWith)?.opening ?? home.opening,
    places,
  };
}

const [standard, master] = rooms.marigold;
const upstairs = { rate: 1, opensWith: "first-floor" } as const;

export const spaces: Space[] = [
  space("marigold-standard-bed", marigold, "bed", [standard]),
  space("marigold-master-bed", marigold, "bed", [master], { rate: 1 }),
  space("marigold-standard-room", marigold, "room", [standard]),
  space("marigold-master-room", marigold, "room", [master], { rate: 1 }),
  space("marigold-whole", marigold, "whole", rooms.marigold),
  space("enso-ground-bed", ensoVilla, "bed", rooms.ground),
  space("enso-first-bed", ensoVilla, "bed", rooms.first, upstairs),
  space("enso-ground-room", ensoVilla, "room", rooms.ground),
  space("enso-first-room", ensoVilla, "room", rooms.first, upstairs),
  space("enso-ground-floor", ensoVilla, "ground-floor", rooms.ground),
  space("enso-first-floor", ensoVilla, "first-floor", rooms.first),
  space("enso-whole", ensoVilla, "whole", [...rooms.ground, ...rooms.first]),
];

/**
 * No longer sold, but some bookings are for it. Until December 2026 a bed at
 * Marigold cost the same in either bedroom.
 */
const retiredSpaces: Space[] = [
  {
    ...space("marigold-bed", marigold, "bed", rooms.marigold),
    label: "Twin bed",
  },
];

/** The space a booking is for, even if it's no longer sold. */
export function findSpace(id: unknown) {
  return [...spaces, ...retiredSpaces].find((item) => item.id === id);
}
