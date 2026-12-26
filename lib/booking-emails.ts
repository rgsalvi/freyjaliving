import { findSpace } from "@/content/booking";
import { checkIn, checkOut } from "@/content/policies";
import { gifts, hasGifts, instagramName, sharingPath } from "@/content/sharing";
import { site, whatsappLinkWith } from "@/content/site";
import { markEmailed, type Booking } from "./bookings";
import { ledgerOf } from "./db";
import { sendEmail } from "./email";
import { render, type Design, type Part } from "./email-design";
import { nightsBetween } from "./enquiry";
import { inbox } from "./inbox";
import { manageUrl } from "./manage-url";
import { isTestMode } from "./razorpay";
import type { GiftPick } from "./gifts";
import { deploymentUrl } from "./site-url";
import { formatDate, money, refundDates, todayInIndia } from "./stays";

export const managerEmail = () =>
  process.env.ENQUIRY_TO_EMAIL || inbox;

const testStrip = ({ is_test }: Booking) =>
  is_test ? "This is a test. Nothing was charged and no stay is reserved." : undefined;

const subjectFor = ({ is_test }: Booking, subject: string) =>
  is_test ? `Test: ${subject}` : subject;

export const bookingUrl = (booking: Booking) =>
  `${deploymentUrl}/booking?id=${booking.token}`;

export function placeName(booking: Booking) {
  const home = findSpace(booking.space)?.home.name;
  return home && !booking.place.includes(home)
    ? `${home}, ${booking.place.toLowerCase()}`
    : booking.place;
}

const nightsText = (booking: Booking) => {
  const nights = nightsBetween(booking.arrival, booking.departure);
  return `${nights} ${nights === 1 ? "night" : "nights"}`;
};

const when = (date: string, time: string) => ({
  weekday: new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    timeZone: "UTC",
  }),
  date: formatDate(date),
  time,
});

/**
 * Leaves titles such as "Dr." with the name that follows. Skips anything that an
 * email app could turn into a link.
 */
function firstName({ name }: Booking) {
  const first = name?.match(/^(\p{L}{1,4}\.\s+)?\S+/u)?.[0] ?? "";
  return /[/:@]|\.\S/.test(first) ? "" : first;
}

/** "Welcome, Asha", or just "Welcome" if there's no name to use. */
const greet = (words: string, booking: Booking) =>
  firstName(booking) ? `${words}, ${firstName(booking)}` : words;

function stay(booking: Booking, rows: [string, string][] = []): Part {
  const home = findSpace(booking.space)?.home;
  return {
    type: "stay",
    place: placeName(booking),
    arriving: when(booking.arrival, `from ${checkIn}`),
    leaving: when(booking.departure, `by ${checkOut}`),
    rows: [
      ...(home ? [["Where", `${home.location}, Goa`] satisfies [string, string]] : []),
      ["Staying", nightsText(booking)],
      ...(booking.women
        ? [["Women", String(booking.women)] satisfies [string, string]]
        : []),
      ...rows,
      ["Booking", booking.reference],
    ],
  };
}

async function toGuest(
  booking: Booking,
  subject: string,
  design: Omit<Design, "audience" | "strip">,
) {
  if (!booking.email) return;
  await sendEmail({
    to: booking.email,
    replyTo: site.contact.email ?? inbox,
    subject: subjectFor(booking, subject),
    ...render({
      ...design,
      audience: "guest",
      strip: testStrip(booking),
      reference: booking.reference,
    }),
  });
}

/** Everything about the booking, with ways to reach her. */
function toManager(
  booking: Booking,
  subject: string,
  {
    preview,
    title,
    before = [],
    rows = [],
  }: {
    preview: string;
    title: string;
    before?: Part[];
    rows?: [string, string][];
  },
) {
  const { name, email, phone, message } = booking;
  return sendEmail({
    to: managerEmail(),
    replyTo: email ?? undefined,
    subject: subjectFor(booking, subject),
    ...render({
      audience: "team",
      strip: testStrip(booking),
      preview,
      title,
      parts: [
        ...before,
        stay(booking, rows),
        { type: "heading", text: name ?? "Guest" },
        ...(message
          ? [{ type: "quote", title: "Her message", text: message } as const]
          : []),
        {
          type: "rows",
          rows: [
            ...(phone ? [["Phone", phone] satisfies [string, string]] : []),
            ...(email ? [["Email", email] satisfies [string, string]] : []),
          ],
        },
        {
          type: "actions",
          links: [
            ...(phone
              ? [
                  { label: "Call", href: `tel:${phone.replace(/[^+\d]/g, "")}` },
                  {
                    label: "WhatsApp",
                    href: `https://wa.me/${phone.replace(/\D/g, "")}`,
                  },
                ]
              : []),
            ...(email
              ? [{ label: "Email", href: `mailto:${encodeURIComponent(email)}` }]
              : []),
          ],
        },
        {
          type: "button",
          link: { label: "See all bookings", href: `${deploymentUrl}${manageUrl(ledgerOf(booking))}` },
        },
      ],
    }),
  });
}

/** Sends each email even if another fails, so one problem can't hide a booking. */
async function sendAll(reference: string, emails: Promise<unknown>[]) {
  for (const result of await Promise.allSettled(emails)) {
    if (result.status === "rejected") {
      console.error(`An email about ${reference} was not sent:`, result.reason);
    }
  }
}

/** Only the refunds she can still get. */
function refundPromise(booking: Booking) {
  const { full, half } = refundDates(booking.arrival);
  const today = todayInIndia();
  if (today <= full) {
    return `Cancel by ${formatDate(full)} for a full refund, or by ${formatDate(half)} for half. Just reply to this email.`;
  }
  if (today <= half) {
    return `Cancel by ${formatDate(half)} and we’ll refund half. Just reply to this email.`;
  }
  return "Reply to this email and tell us. Your stay is less than two weeks away, so we can’t offer a refund if you cancel.";
}

/**
 * The gift is only promised to guests who really are coming. A stay agreed
 * while booking is still a test leaves it out, because the page is a preview.
 */
const share = ({ reference, is_test }: Booking): Part[] =>
  instagramName && is_test === isTestMode()
    ? [
        {
          type: "share",
          title: "Tell your people you’re coming",
          text: is_test
            ? `A preview: once booking opens, guests who share this post and tag ${instagramName} can${hasGifts ? " pick a welcome gift" : " use it on Instagram"}.${hasGifts ? " Test bookings don’t earn one." : ""}`
            : `We’ve made you a post for Instagram. Share it and tag ${instagramName}${hasGifts ? ", then pick a welcome gift from us. Each woman in your group who shares it picks her own" : ""}.`,
          gifts,
          link: {
            label: is_test
              ? `See the post${hasGifts ? " and gifts" : ""}`
              : `Get your post${hasGifts ? " and gift" : ""}`,
            href: `${deploymentUrl}${sharingPath}?booking=${reference}`,
          },
          isPreview: is_test,
        },
      ]
    : [];

/** What we'd like to know before she arrives. Her answers open our WhatsApp chat. */
function questions(booking: Booking): Part[] {
  const name = firstName(booking);
  const whatsapp = whatsappLinkWith(
    [
      `Hi Freyja, ${name ? `it’s ${name}, ` : "this is about "}${booking.is_test ? "test " : ""}booking ${booking.reference}.`,
      "I don’t eat: ",
      "Pillow, soft or hard: ",
      "This would make my trip better: ",
    ].join("\n\n"),
  );
  const isGroup = Number(booking.women) > 1;
  return [
    { type: "heading", text: "Help us get your home ready" },
    {
      type: "text",
      text: [
        "Is there anything you don’t eat, or can’t?",
        "Soft or hard pillows?",
        "And is there anything we could do to make this trip better for you? Big or small. We’ll do our best.",
        ...(isGroup ? ["Coming with others? Tell us for each of you."] : []),
      ].join("\n\n"),
    },
    ...(whatsapp
      ? [
          {
            type: "button",
            link: { label: "Tell us on WhatsApp", href: whatsapp },
          } as const,
        ]
      : []),
    {
      type: "text",
      text: whatsapp
        ? "Not on WhatsApp? Just reply to this email."
        : "Just reply to this email.",
    },
  ];
}

export async function emailConfirmation(booking: Booking) {
  const home = findSpace(booking.space)?.home.name ?? "Freyja";
  await toGuest(booking, `Your stay is booked, ${booking.reference}`, {
    preview: `${home}, from ${formatDate(booking.arrival)}. We look forward to welcoming you.`,
    title: `${greet("We’ll have the kettle on", booking)}.`,
    hasPhoto: true,
    parts: [
      ...(booking.is_test
        ? [
            {
              type: "alert",
              text: "This is a sample of the email you’ll get when you book for real. We may get in touch about the dates you picked. If you’d like to stay with us, reply to this email and tell us.",
            } as const,
          ]
        : []),
      {
        type: "text",
        text: `Your stay at ${home} is booked, and we look forward to welcoming you. There’ll be a dedicated work area, breakfast every morning, and good company when you want it.`,
      },
      stay(
        booking,
        booking.total
          ? [
              [
                booking.is_test ? "Price" : "Paid",
                `${money(booking.total)}, including GST`,
              ],
            ]
          : [],
      ),
      {
        type: "button",
        link: {
          label: booking.total
            ? "See your booking and receipt"
            : "See your booking",
          href: bookingUrl(booking),
        },
      },
      ...questions(booking),
      { type: "heading", text: "Before you arrive" },
      {
        type: "list",
        items: [
          {
            title: "Finding us",
            text: "We’ll send you the address, and how to reach us at any hour.",
          },
          {
            title: "What to bring",
            text: "A government photo ID, or your passport and visa if you’re visiting from abroad.",
          },
          {
            title: "What to leave at home",
            text: "Your bathrobe. We’ll have one ready for you, along with fresh linen. And your hairdryer. We have one, plus a straightener, and a steamer for the dress that didn’t survive the suitcase. Just ask.",
          },
          { title: "If your plans change", text: refundPromise(booking) },
        ],
      },
      ...share(booking),
      {
        type: "text",
        text: "Bring the work, the worries and the good shoes. We got you.",
      },
    ],
  });
  await markEmailed(booking, "emailed_at");
}

/** Only bookings paid for online are announced to the team. */
export const isAnnounced = (booking: Booking) => booking.payment_id !== null;

export const needsTeamEmail = (booking: Booking) =>
  isAnnounced(booking) && !booking.team_emailed_at;

export async function emailTeam(booking: Booking) {
  await toManager(
    booking,
    `New booking from ${formatDate(booking.arrival)}, ${booking.reference}`,
    {
      preview: `${booking.name}, ${placeName(booking)}, ${nightsText(booking)}, ${money(booking.total)}.`,
      title: booking.is_test
        ? `${firstName(booking) || "Someone"} tried booking a stay.`
        : `${firstName(booking) || "A guest"} is coming to stay.`,
      before: booking.is_test
        ? [
            {
              type: "text",
              text: "These are the dates and details from a test booking. If she isn’t one of your testers, she may be interested in staying.",
            },
          ]
        : [],
      rows: [
        [
          booking.is_test ? "Price" : "Paid",
          `${money(booking.total)}, including ${money(booking.gst)} GST`,
        ],
      ],
    },
  );
  await markEmailed(booking, "team_emailed_at");
}

/** Tells the team which welcome gift a guest picked. */
export const announceGift = (booking: Booking, pick: GiftPick) =>
  sendAll(booking.reference, [
    toManager(booking, `${pick.gift} for ${pick.name}, ${booking.reference}`, {
      preview: `${pick.name} (@${pick.instagram}) picked a welcome gift.`,
      title: "A guest picked her welcome gift.",
      before: [
        ...(booking.is_test
          ? [
              {
                type: "text",
                text: "This came from a test booking, so there’s no gift to give.",
              } as const,
            ]
          : []),
        {
          type: "rows",
          rows: [
            ["Gift", pick.gift],
            ["For", pick.name],
            ["Instagram", `@${pick.instagram}`],
          ],
        },
        {
          type: "actions",
          links: [
            {
              label: "Look for her post",
              href: `https://www.instagram.com/${pick.instagram}/`,
            },
          ],
        },
      ],
    }),
  ]);

export const announceBooking = (booking: Booking) =>
  sendAll(booking.reference, [
    emailConfirmation(booking),
    emailTeam(booking),
  ]);

const refundText = ({ refund_amount, refund_status, is_test }: Booking) =>
  refund_amount === 0
    ? "There is no refund for this booking."
    : is_test
      ? `In a real booking, we’d refund ${money(refund_amount)}. This was a test, so there’s nothing to pay back.`
    : refund_status === "sent"
      ? `We’ve sent your refund of ${money(refund_amount)}. It usually reaches you within 5 to 7 working days.`
      : `We’re arranging your refund of ${money(refund_amount)}.`;

const managerRefundText = (booking: Booking) =>
  booking.refund_status === "failed"
    ? `The refund of ${money(booking.refund_amount)} did NOT go through: ${booking.refund_problem} Open the bookings page to try again.`
    : `Refund sent: ${money(booking.refund_amount)}`;

/** For a payment that arrived after the space had gone to someone else. */
export const announceLatePayment = (booking: Booking) =>
  sendAll(booking.reference, [
    toGuest(booking, `We couldn’t complete your booking ${booking.reference}`, {
      preview: refundText(booking),
      title: `${greet("We’re so sorry", booking)}.`,
      parts: [
        {
          type: "text",
          text: "Your payment reached us after we’d stopped holding your space, and someone else has booked it since.",
        },
        { type: "alert", text: refundText(booking) },
        {
          type: "text",
          text: "If you’d still like to stay, reply to this email and we’ll look for other dates with you.",
        },
      ],
    }),
    toManager(booking, `Payment came too late, ${booking.reference}`, {
      preview: managerRefundText(booking),
      title: "This booking was not made.",
      before: [
        {
          type: "text",
          text: "The payment came after we’d stopped holding the space, and someone else had booked it.",
        },
        { type: "alert", text: managerRefundText(booking) },
      ],
    }),
  ]);

export const announceCancellation = (booking: Booking) =>
  sendAll(booking.reference, [
    toGuest(booking, `Your booking ${booking.reference} is cancelled`, {
      preview: booking.total ? refundText(booking) : "Your booking is cancelled.",
      title: "Your booking is cancelled.",
      parts: [
        {
          type: "text",
          text: `${greet("We’re sorry you won’t be with us this time", booking)}. If Goa calls again, we’d love to have you.`,
        },
        ...(booking.total
          ? [{ type: "alert", text: refundText(booking) } as const]
          : []),
        { type: "heading", text: "The stay you cancelled" },
        stay(booking),
      ],
    }),
  ]);

export const announceMove = (booking: Booking) =>
  sendAll(booking.reference, [
    toGuest(booking, `New dates for your stay, ${booking.reference}`, {
      preview: `Now from ${formatDate(booking.arrival)} to ${formatDate(booking.departure)}.`,
      title: `${greet("Your new dates are set", booking)}.`,
      parts: [
        {
          type: "text",
          text: "We’ve moved your stay, and we look forward to seeing you then.",
        },
        stay(booking),
        {
          type: "button",
          link: { label: "See your booking", href: bookingUrl(booking) },
        },
      ],
    }),
  ]);

/** Tells everyone who needs to know how a payment turned out. */
export async function announce({
  outcome,
  booking,
}: {
  outcome: "confirmed" | "already" | "refunded";
  booking: Booking;
}) {
  if (outcome === "confirmed") await announceBooking(booking);
  if (outcome === "refunded") await announceLatePayment(booking);
}
