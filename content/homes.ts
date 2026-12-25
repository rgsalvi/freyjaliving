import type { PhotoName } from "./photos";

export type StayType =
  | "bed"
  | "room"
  | "ground-floor"
  | "first-floor"
  | "whole";

type Opening = {
  /** Such as "15 January 2027". */
  date: string;
  /** The same date as it reads after "opens". */
  when: string;
  earliestArrival: string;
};

export type Rate = {
  label: string;
  /** Tells this rate apart when a way of staying has more than one. */
  where?: string;
  /** What she gets for this price, when that's why the rates differ. */
  note?: string;
  /** In rupees, before GST. For the whole space, however many women share it. */
  perNight: number;
};

export type StayOption = {
  type: StayType;
  name: string;
  summary: string;
  detail: string;
  maxGuests: number;
  /** Shown when more women are coming than this option can hold. */
  tooMany: string;
  rates: Rate[];
  /** Set when this opens later than the home itself. */
  opening?: Opening & { subject: string };
};

export type Home = {
  slug: string;
  name: string;
  /** The village it is in. Never the street address, which only guests get. */
  location: string;
  status: "opening-soon" | "open";
  opening: Opening;
  summary: string;
  intro: string;
  spaces: { name: string; detail: string }[];
  stayOptions: StayOption[];
  /** Shows the diagram of what is shared, which is drawn for the apartment. */
  hasStayMap: boolean;
  photo: PhotoName;
  /**
   * Three pictures (an upright one, then two wide ones) or four wide ones. All
   * must show this home.
   */
  gallery?:
    | [PhotoName, PhotoName, PhotoName]
    | [PhotoName, PhotoName, PhotoName, PhotoName];
  /** What the place around it is like. */
  neighbourhood: string;
  neighbourhoodPhoto: PhotoName;
};

/** The shortest stay offered, in nights. */
export const minimumNights = 7;

/** Every home and floor has these. */
const thingsToBorrow = {
  name: "Things to borrow",
  detail:
    "Hairdryer, straightener, steamer. Just ask, and save the suitcase space for shoes.",
};

const itSupport = {
  name: "IT support",
  detail:
    "Moody laptop? Stubborn phone? Tell us. We got you. On a call, or over coffee nearby, because home stays women-only. Monday to Saturday, 10am to 6pm.",
};

const underTheWeather = {
  name: "Under the weather?",
  detail: "We’re on call with a doctor, nurse and hot soup. On us. Always.",
};

export const marigold: Home = {
  slug: "marigold",
  name: "Marigold",
  location: "Colvale",
  status: "opening-soon",
  opening: {
    date: "15 January 2027",
    when: "on 15 January 2027",
    earliestArrival: "2027-01-15",
  },
  summary:
    "Two shared bedrooms, a living room and a serviced kitchen, for up to four women.",
  intro:
    "A two-bedroom apartment for up to four women in Colvale, Siolim’s lush, quiet neighbour. There’s room to work, room to unwind and a team looking after the details.",
  spaces: [
    {
      name: "The master bedroom",
      detail:
        "The big one, with two twin beds and its own bathroom. A dedicated work area bathed in sunlight, next to your room’s private grazing balcony. What was that about work-life balance?",
    },
    {
      name: "The standard bedroom",
      detail:
        "A calm room to sleep in, with two twin beds. Dedicated work desks, marigold chairs. Goa work vibe check. The desks are in the living area. There’s a bathroom just across from the bedroom door, kept for the two of you, and a balcony off the living room for everyone.",
    },
    {
      name: "Two bathrooms",
      detail:
        "One is attached to the master bedroom. The other is just across from the standard bedroom’s door, and kept for the women staying there. Each has a hand shower, and a rain shower with three levels of pressure. No gaslighting. You deal with enough of that.",
    },
    {
      name: "Ample parking",
      detail:
        "Room for bikes and a car, which you can’t count on everywhere in Goa.",
    },
    {
      name: "Dedicated work areas",
      detail:
        "Two work desks in the living area, kept for the standard bedroom, and a long work table by the balcony in the master bedroom. You’ll find charging docks and good lamps at both, and the Wi-Fi and sockets keep working in a power cut.",
    },
    {
      name: "A living room and serviced kitchen",
      detail:
        "For reading, talking or doing very little. Unless you’ve taken the whole apartment, you share these with the other guests.",
    },
    itSupport,
    underTheWeather,
    thingsToBorrow,
  ],
  stayOptions: [
    {
      type: "bed",
      name: "A bed",
      summary: "Your own twin bed, in a room you share with one other woman.",
      detail:
        "Good if you are travelling alone and comfortable sharing a bedroom. In the master bedroom, there’s a long work table by the balcony. In the standard bedroom, you have dedicated access to a work desk in the living area, and a bathroom just across from your door, for the two of you. Everyone shares the kitchen and living room.",
      maxGuests: 1,
      tooMany:
        "A bed is for one woman. Choose a room or the whole apartment instead.",
      rates: [
        {
          label: "Twin bed, standard bedroom",
          where: "in the standard bedroom",
          note: "Our best-value stay: a calm room to sleep in, shared with one other woman. You have a bathroom just across from your bedroom door, for the two of you, dedicated access to a work desk in the living area, and a balcony off the living room for everyone.",
          perNight: 1700,
        },
        {
          label: "Twin bed, master bedroom",
          where: "in the master bedroom",
          note: "Room to spread out, shared with one other woman: an attached bathroom, a large balcony and a long work table beside it.",
          perNight: 2100,
        },
      ],
    },
    {
      type: "room",
      name: "A room",
      summary: "A whole bedroom, for you alone or with a friend.",
      detail:
        "Both twin beds are reserved for you, so nobody else sleeps in your room. You share the kitchen and living room with the other bedroom. The master bedroom has its own bathroom, a balcony and a long work table beside it. The standard bedroom has a bathroom kept for it, just across from the door, and dedicated access to a work desk in the living area.",
      maxGuests: 2,
      tooMany:
        "A room sleeps two. Choose the whole apartment for three or four.",
      rates: [
        {
          label: "Standard bedroom",
          where: "for the standard bedroom",
          note: "Our best-value bedroom: a calm room to sleep in, for you alone or with a friend. You have a bathroom kept for your room, just across from the door, dedicated access to a work desk in the living area, and a balcony off the living room for everyone.",
          perNight: 3400,
        },
        {
          label: "Master bedroom",
          where: "for the master bedroom",
          note: "Room to spread out, for you alone or with a friend: an attached bathroom, a large balcony and a long work table beside it.",
          perNight: 4200,
        },
      ],
    },
    {
      type: "whole",
      name: "The whole apartment",
      summary: "Every room, for you or your group of women.",
      detail:
        "Both bedrooms and every space in the apartment are reserved for you. Nobody else stays in it while you are there.",
      maxGuests: 4,
      tooMany: "The apartment sleeps four.",
      rates: [{ label: "The whole apartment", perNight: 7400 }],
    },
  ],
  hasStayMap: true,
  photo: "marigoldLivingRoom",
  gallery: [
    "marigoldBalcony",
    "marigoldLivingRoomBalcony",
    "marigoldKitchen",
    "marigoldDining",
  ],
  neighbourhood:
    "Colvale is in North Goa, near the Chapora river, with big trees and small roads. Siolim and its cafés are next door. People live ordinary lives here, which is what we like about it.",
  neighbourhoodPhoto: "siolimRiver",
};

const groundFloorOpening: Opening = {
  date: "1 March 2027",
  when: "on 1 March 2027",
  earliestArrival: "2027-03-01",
};

/** The entire villa can be booked from this day too. */
export const firstFloorOpening: Opening = {
  date: "1 May 2027",
  when: "on 1 May 2027",
  earliestArrival: "2027-05-01",
};

export const ensoVilla: Home = {
  slug: "enso-villa",
  name: "Enso Villa",
  location: "Siolim",
  status: "opening-soon",
  opening: groundFloorOpening,
  summary: `A villa on two independent floors, each with its own living room and kitchen. The ground floor opens first, with two shared bedrooms for up to four women. The first floor follows ${firstFloorOpening.when}, with three more.`,
  intro: `A villa on two independent floors, for up to four women at first and ten from ${firstFloorOpening.date}, with a desk for every guest and a team looking after the details.`,
  spaces: [
    {
      name: "Two independent floors",
      detail:
        "Each floor has its own living room and kitchen, and the first floor has its own entrance. You only share with the women on your floor.",
    },
    {
      name: "The ground floor",
      detail: `Two bedrooms for up to four women, opening ${groundFloorOpening.when}.`,
    },
    {
      name: "The ground-floor bathroom",
      detail:
        "High-pressure hot showers, from an era brought back to life. One large bathroom, shared by the four women on this floor. It has two WCs and two rain showers, each separately enclosed with a lock.",
    },
    {
      name: "A vanity each on the ground floor",
      detail:
        "On the ground floor there are four, one for each guest. A mirror, a basin and a little space just for you, even when the floor is full.",
    },
    {
      name: "The first floor",
      detail: `Three more bedrooms, opening ${firstFloorOpening.when}. That makes room for ten women in all.`,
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
        "One for each woman, with a charging dock and a good lamp. The Wi-Fi and sockets keep working in a power cut.",
    },
    {
      name: "Ample parking",
      detail:
        "Room for bikes and a car, which you can’t count on everywhere in Goa.",
    },
    itSupport,
    underTheWeather,
    thingsToBorrow,
    {
      name: "The same service",
      detail:
        "Breakfast every morning, daily housekeeping, weekly washing and e-bikes to use, just as in Marigold.",
    },
  ],
  stayOptions: [
    {
      type: "bed",
      name: "A bed",
      summary: "Your own twin bed, in a room you share with one other woman.",
      detail:
        "Good if you are travelling alone and comfortable sharing a bedroom.",
      maxGuests: 1,
      tooMany:
        "A bed is for one woman. Choose a room, a floor or the entire villa instead.",
      rates: [
        {
          label: "Twin bed, ground floor",
          where: "on the ground floor",
          perNight: 2400,
        },
        {
          label: "Twin bed, first floor",
          where: "on the first floor",
          perNight: 2200,
        },
      ],
    },
    {
      type: "room",
      name: "A room",
      summary: "A whole bedroom, for you alone or with a friend.",
      detail:
        "Both twin beds are reserved for you, so nobody else sleeps in your room. You share the bathroom, living room and kitchen with the other women on your floor.",
      maxGuests: 2,
      tooMany:
        "A room sleeps two. Choose a floor or the entire villa for a larger group.",
      rates: [
        {
          label: "Bedroom, ground floor",
          where: "on the ground floor",
          perNight: 4600,
        },
        {
          label: "Bedroom, first floor",
          where: "on the first floor",
          perNight: 4200,
        },
      ],
    },
    {
      type: "ground-floor",
      name: "The ground floor",
      summary:
        "Both bedrooms, the bathroom, the living room and the kitchen, for up to four women.",
      detail: "Nobody else stays on this floor while you are there.",
      maxGuests: 4,
      tooMany: "The ground floor sleeps four.",
      rates: [{ label: "The whole ground floor", perNight: 8100 }],
    },
    {
      type: "first-floor",
      name: "The first floor",
      summary: `All three bedrooms, the bathroom, the living room and the kitchen, with its own entrance, for up to six women. From ${firstFloorOpening.date}.`,
      detail: "Nobody else stays on this floor while you are there.",
      maxGuests: 6,
      tooMany: "The first floor sleeps six.",
      rates: [{ label: "The whole first floor", perNight: 11200 }],
      opening: {
        ...firstFloorOpening,
        subject: "The first floor of Enso Villa",
      },
    },
    {
      type: "whole",
      name: "The entire villa",
      summary: `Both floors and all five bedrooms, for up to ten women. From ${firstFloorOpening.date}.`,
      detail: "Nobody else stays in the villa while you are there.",
      maxGuests: 10,
      tooMany: "Enso Villa sleeps ten.",
      rates: [{ label: "The entire villa", perNight: 19000 }],
      opening: { ...firstFloorOpening, subject: "The entire villa" },
    },
  ],
  hasStayMap: false,
  photo: "ensoVeranda",
  gallery: ["ensoDoor", "ensoLivingRoom", "ensoBalconyRoom"],
  neighbourhood:
    "Siolim is a village in North Goa, near the Chapora river, with old houses, big trees and small roads. People live ordinary lives here, which is what we like about it.",
  neighbourhoodPhoto: "mandremCoast",
};

/** In the order they open. */
export const homes = [marigold, ensoVilla];

export function findHome(slug: unknown) {
  return homes.find((home) => home.slug === slug);
}

export function stayOption(home: Home, type: unknown) {
  return home.stayOptions.find((option) => option.type === type);
}

/** The most women a home can hold. */
export function maxWomen(home: Home) {
  return Math.max(...home.stayOptions.map((option) => option.maxGuests));
}

export const womenLabels = [
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

export function rupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Such as "₹3,400 a night for the standard bedroom, or ₹4,200 for the master bedroom". */
export function rateText(option: StayOption) {
  return option.rates
    .map(({ perNight, where }, index) =>
      [rupees(perNight), index === 0 && "a night", where]
        .filter(Boolean)
        .join(" "),
    )
    .join(", or ");
}

export function lowestRate(home: Home) {
  return Math.min(
    ...home.stayOptions.flatMap(({ rates }) =>
      rates.map(({ perNight }) => perNight),
    ),
  );
}
