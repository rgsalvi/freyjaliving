export type SiteStatus =
  | "opening-soon"
  | "taking-requests"
  | "testing"
  | "booking";

/**
 * "opening-soon": visitors register their interest.
 * "taking-requests": visitors ask for specific dates and the team confirms by
 * reply. Neither of these takes a payment or confirms a booking by itself.
 * "testing": visitors register their interest on /enquire. Testers with the
 * link can try booking on /book, where nothing is charged or reserved.
 * "booking": visitors book and pay online.
 * next.config.ts works out which of the last two applies.
 */
const status: SiteStatus =
  process.env.NEXT_PUBLIC_BOOKING === "on"
    ? "booking"
    : process.env.NEXT_PUBLIC_BOOKING === "test"
      ? "testing"
      : "opening-soon";

const ctaLabels: Record<SiteStatus, string> = {
  "opening-soon": "Register your interest",
  "taking-requests": "Request your stay",
  testing: "Register your interest",
  booking: "Book your stay",
};

export const site = {
  name: "Freyja Living",
  /** The main address. Other domains redirect to it (next.config.ts). */
  domain: "www.freyjaliving.com",
  status: status as SiteStatus,
  cta: ctaLabels[status],
  /** Set to true once the gift's terms, supply and helmet safety are approved. */
  showMilestoneGift: false,
  /** Each of these appears on the site as soon as it has a value. */
  contact: {
    email: "info@freyjaliving.com" as string | null,
    /** Full number with country code, digits only. */
    whatsapp: "919673639468" as string | null,
    instagram: "https://www.instagram.com/freyjaliving/" as string | null,
  },
};

/** Whether /book shows the booking form, for real or as a test. */
export const isBookingOpen =
  site.status === "booking" || site.status === "testing";

/** Where the main button leads: the enquiry form, or booking once it's open. */
export const enquiryPath = site.status === "testing" ? "/enquire" : "/book";

export const nav = [
  { href: "/the-freyja-way", label: "The Freyja way" },
  { href: "/homes", label: "Our homes" },
  { href: "/living-with-us", label: "Living with us" },
  { href: "/women-of-freyja", label: "Women of Freyja" },
  { href: "/faq", label: "FAQs" },
];

/** Opens a WhatsApp chat with the message written but not yet sent. */
export function whatsappLinkWith(message: string) {
  return site.contact.whatsapp
    ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`
    : null;
}

export const whatsappLink = whatsappLinkWith(
  "Hello, I'd like to ask about staying at Freyja Living.",
);

/** The number as people read it. Indian numbers get their usual spacing. */
export const phoneText =
  site.contact.whatsapp &&
  `+${site.contact.whatsapp.replace(/^(91)(\d{5})(\d{5})$/, "$1 $2 $3")}`;
