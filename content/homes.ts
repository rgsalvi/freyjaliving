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
  name: string;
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

export const marigold: Home = {
  slug: "marigold",
  name: "Marigold",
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
      name: "Two bathrooms",
      detail: "One of them is attached to the master bedroom.",
    },
    {
      name: "Ample parking",
      detail:
        "Room for bikes and a car, which you can’t count on everywhere in Goa.",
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
    "We’ll publish measurements for steps, doorways and the bathrooms before Marigold opens.",
  stayOptions: [
    {
      type: "bed",
      name: "A bed",
      summary: "Your own twin bed, in a room you share with one other woman.",
      detail:
        "Good if you are travelling alone and comfortable sharing a bedroom. Your desk is yours for the whole stay.",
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
        "Both twin beds are reserved for you, so nobody else sleeps in your room. You share the kitchen and living room with the other bedroom.",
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

export const ensoVilla: Home = {
  slug: "enso-villa",
  name: "Enso Villa",
  status: "opening-soon",
  opening: { month: "February 2027", earliestArrival: "2027-02-01" },
  summary:
    "A villa on two floors. The ground floor opens first, with two shared bedrooms for up to four women. The first floor follows in April 2027, with three more.",
  intro:
    "A villa on two floors, for up to four women at first and ten from April 2027, with a desk for every guest and a team looking after the details.",
  spaces: [
    {
      name: "The ground floor",
      detail: "Two bedrooms for up to four women, opening in February 2027.",
    },
    {
      name: "The ground-floor bathroom",
      detail:
        "One large bathroom, shared by the four women on this floor. It has two WCs and two rain showers, each separately enclosed with a lock.",
    },
    {
      name: "A vanity each on the ground floor",
      detail:
        "On the ground floor there are four, one for each guest. A mirror, a basin and a little space just for you, even when the floor is full.",
    },
    {
      name: "The first floor",
      detail:
        "Three more bedrooms, opening in April 2027. That makes room for ten women in all.",
    },
    {
      name: "The first-floor bathroom",
      detail:
        "One large bathroom, shared by up to six women. It has two WCs, two showers and four vanity stations, so you share those too when the floor is full.",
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
      name: "Ample parking",
      detail:
        "Room for bikes and a car, which you can’t count on everywhere in Goa.",
    },
    {
      name: "The same service",
      detail:
        "Breakfast every morning, daily housekeeping, weekly washing and e-bikes to use, just as in Marigold.",
    },
  ],
  access:
    "We’ll publish measurements for steps, doorways and the bathrooms before Enso Villa opens.",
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
        "Both twin beds are reserved for you, so nobody else sleeps in your room. You share the bathroom and the rest of the villa with the other guests.",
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
export const homes = [marigold, ensoVilla];

export function findHome(slug: unknown) {
  return homes.find((home) => home.slug === slug);
}

export function stayOption(home: Home, type: unknown) {
  return home.stayOptions.find((option) => option.type === type);
}
