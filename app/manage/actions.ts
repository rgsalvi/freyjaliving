"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { spaces } from "@/content/booking";
import {
  announce,
  announceCancellation,
  announceMove,
  emailConfirmation,
  emailTeam,
  needsTeamEmail,
} from "@/lib/booking-emails";
import {
  addByHand,
  cancelBooking,
  checkPayment,
  getBooking,
  moveBooking,
  sendRefund,
  unsettledBookings,
} from "@/lib/bookings";
import { isEmail, nightsBetween } from "@/lib/enquiry";
import {
  emailSignInLink,
  requireManager,
  signInWith,
  signOut,
} from "@/lib/manager";
import { isRazorpayReady } from "@/lib/razorpay";
import { money, refundPercent, todayInIndia } from "@/lib/stays";

export type Result = { ok: boolean; message: string } | null;

const text = (form: FormData, name: string) =>
  String(form.get(name) ?? "")
    .trim()
    .slice(0, 2000);

export async function requestLink(): Promise<Result> {
  try {
    return (await emailSignInLink())
      ? { ok: true, message: "Sent. Check Freyja’s inbox for the link." }
      : {
          ok: false,
          message: "Several links were sent in the last hour. Use the latest, or try again later.",
        };
  } catch (error) {
    console.error("Sign-in link not sent:", error);
    return {
      ok: false,
      message: "The link could not be sent. Check the settings in Vercel, listed in the README.",
    };
  }
}

export async function useLink(_: Result, form: FormData): Promise<Result> {
  if (!(await signInWith(text(form, "key")))) {
    return {
      ok: false,
      message: "This link has expired or was already used. Ask for a new one.",
    };
  }
  redirect("/manage");
}

export async function leave() {
  await signOut();
  redirect("/manage/sign-in");
}

function readDates(form: FormData) {
  const arrival = text(form, "arrival");
  const departure = text(form, "departure");
  const nights = nightsBetween(arrival, departure);
  return nights !== null && nights >= 1 && nights <= 400
    ? { arrival, departure }
    : null;
}

const datesProblem: Result = {
  ok: false,
  message: "Choose both dates, with the departure after the arrival.",
};
const placeProblem: Result = {
  ok: false,
  message: "That space isn’t free for all of those nights.",
};

export async function addBooking(_: Result, form: FormData): Promise<Result> {
  await requireManager();
  const dates = readDates(form);
  if (!dates) return datesProblem;
  const [spaceId, index] = text(form, "place").split("|");
  const space = spaces.find(({ id }) => id === spaceId);
  const place = space?.places[Number(index)];
  if (!space || !place) return { ok: false, message: "Choose a space." };

  const isBlock = form.get("kind") === "blocked";
  const name = text(form, "name");
  const email = text(form, "email");
  if (!isBlock && !name) return { ok: false, message: "Add the guest’s name." };
  if (email && !isEmail(email)) {
    return { ok: false, message: "Check the email address." };
  }
  const booking = await addByHand(
    place,
    space.id,
    dates.arrival,
    dates.departure,
    {
      status: isBlock ? "blocked" : "confirmed",
      name: name || undefined,
      email: isBlock ? undefined : email || undefined,
      phone: text(form, "phone") || undefined,
      message: text(form, "message") || undefined,
    },
  );
  if (!booking) return placeProblem;
  refresh();
  if (isBlock) return { ok: true, message: `${place.name} is closed for those nights.` };
  if (!email) return { ok: true, message: `Added as ${booking.reference}.` };
  try {
    await emailConfirmation(booking);
    return { ok: true, message: `Added as ${booking.reference}, and confirmed by email.` };
  } catch (error) {
    console.error("Confirmation not sent:", error);
    return {
      ok: true,
      message: `Added as ${booking.reference}. The confirmation email was not sent.`,
    };
  }
}

export async function changeDates(_: Result, form: FormData): Promise<Result> {
  await requireManager();
  const dates = readDates(form);
  if (!dates) return datesProblem;
  const moved = await moveBooking(
    Number(form.get("id")),
    dates.arrival,
    dates.departure,
  );
  if (!moved) return placeProblem;
  if (moved.status === "confirmed") await announceMove(moved);
  refresh();
  return { ok: true, message: "The dates are changed." };
}

export async function cancel(_: Result, form: FormData): Promise<Result> {
  await requireManager();
  const booking = await getBooking(Number(form.get("id")));
  if (!booking) return { ok: false, message: "This booking no longer exists." };
  const choice = form.get("refund");
  const percent =
    choice === "full"
      ? 100
      : choice === "none"
        ? 0
        : refundPercent(booking.arrival, todayInIndia());
  const cancelled = await cancelBooking(
    booking.id,
    Math.round((booking.total * percent) / 100),
  );
  if (!cancelled) return { ok: false, message: "It was already cancelled." };
  if (booking.status === "confirmed") await announceCancellation(cancelled);
  refresh();
  return { ok: true, message: "Cancelled." };
}

export async function retryRefund(_: Result, form: FormData): Promise<Result> {
  await requireManager();
  const booking = await getBooking(Number(form.get("id")));
  if (!booking) return { ok: false, message: "This booking no longer exists." };
  const { refund_status, refund_problem, refund_amount } =
    await sendRefund(booking);
  refresh();
  return refund_status === "sent"
    ? { ok: true, message: `${money(refund_amount)} is on its way.` }
    : { ok: false, message: `Not sent. Razorpay said: ${refund_problem}` };
}

export async function resendConfirmation(
  _: Result,
  form: FormData,
): Promise<Result> {
  await requireManager();
  const booking = await getBooking(Number(form.get("id")));
  if (!booking?.email || booking.status !== "confirmed") {
    return { ok: false, message: "There is nobody to email." };
  }
  try {
    await emailConfirmation(booking);
    // The team's own notice goes again only if it failed the first time.
    if (needsTeamEmail(booking)) await emailTeam(booking);
    refresh();
    return { ok: true, message: `Sent to ${booking.email}.` };
  } catch (error) {
    console.error(`Emails about ${booking.reference} not sent:`, error);
    refresh();
    return {
      ok: false,
      message: `Not everything was sent. ${error instanceof Error ? error.message : ""}`,
    };
  }
}

/** Returns whether any booking turned out to be paid. */
export async function findMissedPayments() {
  await requireManager();
  if (!isRazorpayReady()) return false;
  let isAnyFound = false;
  for (const booking of await unsettledBookings()) {
    try {
      const settled = await checkPayment(booking);
      if (settled.outcome === "unpaid") continue;
      isAnyFound = true;
      await announce(settled);
    } catch (error) {
      console.error(`Could not check ${booking.reference}:`, error);
    }
  }
  return isAnyFound;
}
