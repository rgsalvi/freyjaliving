import { site } from "./site";

export type Gift = {
  name: string;
  note: string;
  isOffered: boolean;
  /** Something we need to know to get this gift ready. */
  question?: { label: string; hint: string; missing: string };
};

/**
 * What a guest can choose from when she shares that she's coming. The menu shows
 * on /coming-to-freyja and in her confirmation email. Add a gift here, or set
 * `isOffered` to false to take one off. With nothing on offer, guests are still
 * invited to share, without a gift.
 */
const allGifts: Gift[] = [
  {
    name: "A surf lesson",
    note: "With Prana in Mandrem. We’ll find a day that suits you and the sea.",
    isOffered: true,
  },
  {
    name: "Three local beers",
    note: "Some of Goa’s best, cold in your fridge. For guests aged 21 and over.",
    isOffered: true,
  },
  {
    name: "Fresh tarts",
    note: "From the woman who bakes our morning tarts, with your name on the box.",
    isOffered: true,
  },
  {
    name: "A postcard from Goa, for your phone",
    note: "A beautiful case with a little of Goa on it, picked to fit your phone. Long after you’ve unpacked, Goa is still in your hand.",
    isOffered: true,
    question: {
      label: "Which phone do you have?",
      hint: "The exact model, such as iPhone 17 Pro or Galaxy S25. If we can’t find a case for it, you can pick another gift.",
      missing: "Tell us which phone you have, so that the case fits.",
    },
  },
];

export const gifts = allGifts.filter(({ isOffered }) => isOffered);
export const hasGifts = gifts.length > 0;

export const sharingPath = "/coming-to-freyja";

/** Until booking is real, guests see a preview that they can't share. */
export const isSharingOpen = site.status === "booking";

export const instagramName = site.contact.instagram
  ? `@${new URL(site.contact.instagram).pathname.replaceAll("/", "")}`
  : null;

/**
 * Says nothing about dates or which home, so that guests stay safe. India's
 * advertising code asks for a label on posts made in return for a gift, and
 * "#freegift" is one it accepts.
 */
export const caption = [
  "Next stop, Freyja. I’m off to Goa to do good work, slow down a little and make some room for myself.",
  [instagramName, "#FreyjaLiving", hasGifts && "#freegift"]
    .filter(Boolean)
    .join(" "),
].join("\n\n");

export const post = {
  file: isSharingOpen ? "/share/next-stop-freyja.jpg" : "/share/preview.jpg",
  width: 1080,
  height: 1350,
  alt: "A woman on a sunlit, palm-lined road in Goa, with the words “Next stop, Freyja.” and the Freyja Living logo",
};
