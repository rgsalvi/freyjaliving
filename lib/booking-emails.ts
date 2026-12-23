import { findSpace } from "@/content/booking";
import { checkIn, checkOut } from "@/content/policies";
import { site } from "@/content/site";
import { markEmailed, type Booking } from "./bookings";
import { sendEmail } from "./email";
import { isTestMode } from "./razorpay";
import { deploymentUrl } from "./site-url";
import { formatDate, money, refundDates } from "./stays";

export const managerEmail = () =>
  process.env.ENQUIRY_TO_EMAIL || site.contact.email!;

const testNote = () =>
  isTestMode() ? ["This is a test booking. No money was taken.", ""] : [];

export const bookingUrl = (booking: Booking) =>
  `${deploymentUrl}/booking?id=${booking.token}`;

export function placeName(booking: Booking) {
  const home = findSpace(booking.space)?.home.name;
  return home && !booking.place.includes(home)
    ? `${home}, ${booking.place.toLowerCase()}`
    : booking.place;
}

function stayLines(booking: Booking) {
  return [
    `Booking: ${booking.reference}`,
    `Where: ${placeName(booking)}`,
    `Arriving: ${formatDate(booking.arrival)}, from ${checkIn}`,
    `Leaving: ${formatDate(booking.departure)}, by ${checkOut}`,
    ...(booking.women ? [`Women: ${booking.women}`] : []),
  ];
}

async function toGuest(booking: Booking, subject: string, lines: string[]) {
  if (!booking.email) return;
  await sendEmail({
    to: booking.email,
    replyTo: site.contact.email ?? undefined,
    subject,
    text: [
      ...testNote(),
      `Dear ${booking.name},`,
      "",
      ...lines,
      "",
      "Warmly,",
      "Freyja Living",
      ...(site.contact.whatsapp ? [`WhatsApp: +${site.contact.whatsapp}`] : []),
      `Email: ${site.contact.email}`,
    ].join("\n"),
  });
}

function toManager(subject: string, booking: Booking, lines: string[]) {
  return sendEmail({
    to: managerEmail(),
    replyTo: booking.email ?? undefined,
    subject,
    text: [
      ...testNote(),
      ...stayLines(booking),
      `Name: ${booking.name}`,
      `Email: ${booking.email}`,
      `Phone: ${booking.phone}`,
      ...(booking.message ? [`Message: ${booking.message}`] : []),
      "",
      ...lines,
      "",
      `See all bookings: ${deploymentUrl}/manage`,
    ].join("\n"),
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

export async function emailConfirmation(booking: Booking) {
  const { full, half } = refundDates(booking.arrival);
  await toGuest(booking, `Your stay is booked, ${booking.reference}`, [
    "Your stay is booked, and we look forward to welcoming you.",
    "",
    ...stayLines(booking),
    ...(booking.total ? [`Paid: ${money(booking.total)}, including GST`] : []),
    "",
    "We'll send you the address and how to reach us at any hour before you arrive. Please bring a government photo ID, or your passport and visa if you're visiting from abroad.",
    "",
    `If your plans change, you'll get a full refund if you cancel by ${formatDate(full)}, and half by ${formatDate(half)}. Just reply to this email.`,
    "",
    `Your booking and receipt: ${bookingUrl(booking)}`,
  ]);
  await markEmailed(booking.id, "emailed_at");
}

/** Only bookings paid for online are announced to the team. */
export const needsTeamEmail = (booking: Booking) =>
  booking.payment_id !== null && !booking.team_emailed_at;

export async function emailTeam(booking: Booking) {
  await toManager(`New booking ${booking.reference}`, booking, [
    `Paid: ${money(booking.total)}, including ${money(booking.gst)} GST`,
  ]);
  await markEmailed(booking.id, "team_emailed_at");
}

export const announceBooking = (booking: Booking) =>
  sendAll(booking.reference, [
    emailConfirmation(booking),
    emailTeam(booking),
  ]);

const refundText = ({ refund_amount, refund_status }: Booking) =>
  refund_amount === 0
    ? "There is no refund for this booking."
    : refund_status === "sent"
      ? `We've sent your refund of ${money(refund_amount)}. It usually reaches you within 5 to 7 working days.`
      : `We're arranging your refund of ${money(refund_amount)}.`;

const managerRefundText = (booking: Booking) =>
  booking.refund_status === "failed"
    ? `The refund of ${money(booking.refund_amount)} did NOT go through: ${booking.refund_problem} Open the bookings page to try again.`
    : `Refund sent: ${money(booking.refund_amount)}`;

/** For a payment that arrived after the space had gone to someone else. */
export const announceLatePayment = (booking: Booking) =>
  sendAll(booking.reference, [
    toGuest(booking, `We couldn't complete your booking ${booking.reference}`, [
      "Your payment reached us after we'd stopped holding your space, and someone else has booked it since. We're so sorry.",
      "",
      refundText(booking),
      "",
      "If you'd still like to stay, reply to this email and we'll look for other dates with you.",
    ]),
    toManager(`Payment came too late, ${booking.reference}`, booking, [
      "The space had already been booked by someone else, so this booking was not made.",
      managerRefundText(booking),
    ]),
  ]);

export const announceCancellation = (booking: Booking) =>
  sendAll(booking.reference, [
    toGuest(booking, `Your booking ${booking.reference} is cancelled`, [
      "Your booking is cancelled.",
      "",
      ...stayLines(booking),
      "",
      ...(booking.total ? [refundText(booking)] : []),
    ]),
  ]);

export const announceMove = (booking: Booking) =>
  sendAll(booking.reference, [
    toGuest(booking, `New dates for your stay, ${booking.reference}`, [
      "Your booking has new dates.",
      "",
      ...stayLines(booking),
      "",
      `Your booking: ${bookingUrl(booking)}`,
    ]),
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
