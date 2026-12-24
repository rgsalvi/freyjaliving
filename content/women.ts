import type { DrawingName } from "@/components/drawing";

/**
 * Everyone here is a real person who has agreed to appear. Use first names only,
 * and never a stock photograph or a quote she didn't give.
 */
export type Woman = {
  name: string;
  role: string;
  line: string;
  /** Explains a word in the line that a visitor may not know. */
  note?: string;
  /** Shown until there is a photograph of her. */
  drawing: DrawingName;
  /** A file in public/women, with a description for people who can't see it. */
  photo?: { file: string; alt: string };
};

export type Review = {
  quote: string;
  name: string;
  /** Such as "Stayed at Marigold in February 2027". */
  stay: string;
};

export const team: Woman[] = [
  {
    name: "Pranjal",
    role: "Head of admin and operations",
    line: "She keeps the lights on.",
    drawing: "lamp",
    photo: {
      file: "pranjal.jpg",
      alt: "Pranjal smiling at a table with her laptop, in a pink Freyja Living shirt",
    },
  },
  {
    name: "Seema",
    role: "Head of housekeeping",
    line: "She makes the space feel like a home.",
    drawing: "linen",
    photo: {
      file: "seema.jpg",
      alt: "Seema sitting in a blue armchair, in a bright pink patterned kurta",
    },
  },
  {
    name: "Queen",
    role: "Guest relations",
    line: "Got a problem? She’ll solve it.",
    drawing: "thread",
    photo: {
      file: "queen.jpg",
      alt: "Queen sitting at a white table, in black-framed glasses and a pink Freyja Living shirt",
    },
  },
  {
    name: "Sandisha",
    role: "Chef",
    line: "Morning tea with hot buttered poie? She’s got your back.",
    note: "Poie is a Goan bread.",
    drawing: "breakfast",
    photo: {
      file: "sandisha.jpg",
      alt: "Sandisha smiling in a blue armchair with her hand by her cheek, in a navy patterned dress",
    },
  },
];

/** Women whose work reaches our guests. The section appears with the first one. */
export const partners: Woman[] = [];

/** Real reviews from guests. The section appears with the first one. */
export const reviews: Review[] = [];
