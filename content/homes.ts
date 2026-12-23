export type StayType = "bed" | "room" | "whole";

export type StayOption = {
  type: StayType;
  name: string;
  summary: string;
  detail: string;
  maxGuests: number;
  /** Shown when more women are coming than this option can hold. */
  tooMany: string;
  basis: string;
};

export type Home = {
  slug: string;
  /** How the home is named in a sentence, such as "the apartment". */
  name: string;
  title: string;
  status: "opening-soon" | "open";
  opening: { month: string; earliestArrival: string };
  summary: string;
  intro: string;
  spaces: { name: string; detail: string }[];
  access: string;
  stayOptions: StayOption[];
  /** Shows the diagram of what is shared, which is drawn for the apartment. */
  hasStayMap: boolean;
  photo: "goanHouse" | "palmRoad";
};

/** The shortest stay offered, in nights. */
export const minimumNights = 7;

export const apartment: Home = {
  slug: "siolim-apartment",
  name: "the apartment",
  title: "The Siolim apartment",
  status: "opening-soon",
  opening: { month: "January 2027", earliestArrival: "2027-01-01" },
  summary:
    "Two shared bedrooms, a living room and a serviced kitchen, for up to four women.",
  intro:
    "A two-bedroom apartment for up to four women, with room to work, room to unwind and a team looking after the details.",
  spaces: [
    {
      name: "Two bedrooms",
      detail:
        "Each has two single beds. Take one bed, or keep the whole room to yourself.",
    },
    {
      name: "Four vanity stations",
      detail:
        "A mirror, a basin and a little space just for you, even when the apartment is full.",
    },
    {
      name: "Two showers and two WCs",
      detail:
        "Each one is separately enclosed and locks from the inside. The showers are rain showers. Both bedrooms share this area equally, so it isn’t an ensuite.",
    },
    {
      name: "Four desks",
      detail:
        "One for each woman, with Wi-Fi and sockets that keep working in a power cut.",
    },
    {
      name: "A living room and serviced kitchen",
      detail:
        "For reading, talking or doing very little. Unless you’ve taken the whole apartment, you share these with the other guests.",
    },
  ],
  access:
    "We’ll publish measurements for steps, doorways, parking and the bathrooms before the apartment opens.",
  stayOptions: [
    {
      type: "bed",
      name: "A bed",
      summary: "Your own twin bed, in a room you share with one other woman.",
      detail:
        "Good if you are travelling alone and comfortable sharing a bedroom. Your desk and vanity station are yours for the whole stay.",
      maxGuests: 1,
      tooMany:
        "A bed is for one woman. Choose a room or the whole apartment instead.",
      basis: "Priced per bed",
    },
    {
      type: "room",
      name: "A room",
      summary: "A whole bedroom, for you alone or with a friend.",
      detail:
        "Both twin beds are reserved for you, so nobody else sleeps in your room. Showers, WCs, the kitchen and living room are shared with the other bedroom.",
      maxGuests: 2,
      tooMany: "A room sleeps two. Choose the whole apartment for three or four.",
      basis: "Priced per room",
    },
    {
      type: "whole",
      name: "The whole apartment",
      summary: "Every room, for you or your group of women.",
      detail:
        "Both bedrooms and every space in the apartment are reserved for you. Nobody else stays in it while you are there.",
      maxGuests: 4,
      tooMany: "The apartment sleeps four.",
      basis: "Priced for the whole apartment",
    },
  ],
  hasStayMap: true,
  photo: "goanHouse",
};

export const villa: Home = {
  slug: "siolim-villa",
  name: "the villa",
  title: "The Siolim villa",
  status: "opening-soon",
  opening: { month: "February 2027", earliestArrival: "2027-02-01" },
  summary:
    "Two shared bedrooms for up to four women to begin with, and five bedrooms for up to ten by April 2027.",
  intro:
    "A villa for up to four women at first and ten by April 2027, with a desk for every guest and a team looking after the details.",
  spaces: [
    {
      name: "Two bedrooms, then five",
      detail:
        "We open with two bedrooms in February 2027. Three more join them by April 2027, which makes room for ten women.",
    },
    {
      name: "Twin beds",
      detail:
        "Every bedroom has two. Take one bed, or keep the whole bedroom to yourself.",
    },
    {
      name: "A desk of your own",
      detail:
        "One for each woman, with Wi-Fi and sockets that keep working in a power cut.",
    },
    {
      name: "The same service",
      detail:
        "Breakfast every morning, daily housekeeping, weekly washing and e-bikes to use, just as in the apartment.",
    },
  ],
  access:
    "We’ll publish measurements for steps, doorways, parking and the bathrooms before the villa opens.",
  stayOptions: [
    {
      type: "bed",
      name: "A bed",
      summary: "Your own twin bed, in a room you share with one other woman.",
      detail:
        "Good if you are travelling alone and comfortable sharing a bedroom.",
      maxGuests: 1,
      tooMany: "A bed is for one woman. Choose a room or the whole villa instead.",
      basis: "Priced per bed",
    },
    {
      type: "room",
      name: "A room",
      summary: "A whole bedroom, for you alone or with a friend.",
      detail:
        "Both twin beds are reserved for you, so nobody else sleeps in your room. You share the rest of the villa with the other guests.",
      maxGuests: 2,
      tooMany: "A room sleeps two. Choose the whole villa for three or four.",
      basis: "Priced per room",
    },
    {
      type: "whole",
      name: "The whole villa",
      summary: "Every room, for you or your group of women.",
      detail: "Nobody else stays in the villa while you are there.",
      maxGuests: 4,
      tooMany: "Ask us about groups of more than four.",
      basis: "Priced for the whole villa",
    },
  ],
  hasStayMap: false,
  photo: "palmRoad",
};

/** In the order they open. */
export const homes = [apartment, villa];

export function findHome(slug: unknown) {
  return homes.find((home) => home.slug === slug);
}

export function stayOption(home: Home, type: unknown) {
  return home.stayOptions.find((option) => option.type === type);
}
