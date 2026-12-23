import { site } from "./site";

/**
 * What a guest gets for sharing that she's coming. The wording is used in her
 * confirmation email and on /coming-to-freyja. Set it to null to stop offering
 * a gift.
 */
export const welcomeGift: string | null = "a little welcome gift";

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
  [instagramName, "#FreyjaLiving", welcomeGift && "#freegift"]
    .filter(Boolean)
    .join(" "),
].join("\n\n");

export const post = {
  file: isSharingOpen ? "/share/next-stop-freyja.jpg" : "/share/preview.jpg",
  width: 1080,
  height: 1350,
  alt: "A woman on a sunlit, palm-lined road in Goa, with the words “Next stop, Freyja.” and the Freyja Living logo",
};
