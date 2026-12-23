export type StayType = "bed" | "room" | "apartment";

export type StayOption = {
  type: StayType;
  name: string;
  summary: string;
  detail: string;
  maxGuests: number;
  basis: string;
};

/** The shortest stay offered, in nights. */
export const minimumNights = 7;

/** When the first home opens. Arrivals before the date are refused. */
export const opening = { month: "January 2027", earliestArrival: "2027-01-01" };

export type Home = {
  slug: string;
  name: string;
  place: string;
  status: "opening-soon" | "open";
  summary: string;
  stayOptions: StayOption[];
};

export const homes: Home[] = [
  {
    slug: "siolim-goa",
    name: "Siolim",
    place: "Siolim, Goa",
    status: "opening-soon",
    summary:
      "A ground-floor, two-bedroom apartment for up to four women, in a village in North Goa.",
    stayOptions: [
      {
        type: "bed",
        name: "A bed",
        summary: "Your own twin bed, in a room you share with one other woman.",
        detail:
          "Good if you are travelling alone and comfortable sharing a bedroom. Your desk and vanity station are yours for the whole stay.",
        maxGuests: 1,
        basis: "Priced per bed",
      },
      {
        type: "room",
        name: "A room",
        summary: "A whole bedroom, for you alone or with a friend.",
        detail:
          "Both twin beds are reserved for you, so nobody else sleeps in your room. Showers, WCs, the kitchen and living room are shared with the other bedroom.",
        maxGuests: 2,
        basis: "Priced per room",
      },
      {
        type: "apartment",
        name: "An apartment",
        summary: "The whole apartment, for you or your group of women.",
        detail:
          "Both bedrooms and every space in the apartment are reserved for you. Nobody else stays in it while you are there.",
        maxGuests: 4,
        basis: "Priced per apartment",
      },
    ],
  },
];

export const siolim = homes[0];

export function stayOption(type: StayType) {
  return siolim.stayOptions.find((option) => option.type === type)!;
}

export function isStayType(value: unknown): value is StayType {
  return value === "bed" || value === "room" || value === "apartment";
}
