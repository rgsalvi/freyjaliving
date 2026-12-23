"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { holdMinutes } from "@/content/booking";
import { isBookingOpen, site } from "@/content/site";
import { announce } from "@/lib/booking-emails";
import { readBooking, type BookingErrors } from "@/lib/booking-form";
import { checkPayment, findBooking, hold, settle } from "@/lib/bookings";
import { checkoutFor, type Checkout } from "@/lib/checkout";
import { holdCookie } from "@/lib/hold-cookie";
import { fetchPayment, isCheckoutSignature, isPractice } from "@/lib/razorpay";
import { quote, todayInIndia } from "@/lib/stays";

export type StartState =
  | { status: "idle" }
  | { status: "invalid"; errors: BookingErrors }
  | { status: "failed"; message: string }
  | { status: "taken" }
  | { status: "pay"; checkout: Checkout };

export async function startBooking(
  _previous: StartState,
  form: FormData,
): Promise<StartState> {
  if (!isBookingOpen) {
    return { status: "failed", message: "Online booking isn’t open yet." };
  }
  // Hidden from people, so only automated submissions fill it in.
  if (form.get("website")) return { status: "taken" };

  const read = readBooking(
    form,
    todayInIndia(),
    site.status === "testing",
  );
  if (!read.ok) return { status: "invalid", errors: read.errors };
  const { space, arrival, departure, guest } = read.request;

  if (Number(form.get("total")) !== quote(space, arrival, departure).total) {
    return {
      status: "failed",
      message:
        "The price of this stay changed while you were here. Reload the page to see it, then book again.",
    };
  }

  try {
    const jar = await cookies();
    const result = await hold(
      space,
      arrival,
      departure,
      guest,
      await visitorId(),
      jar.get(holdCookie)?.value,
    );
    if (result === "taken") return { status: "taken" };
    if (result === "too-many") {
      return {
        status: "failed",
        message: `You have several unpaid bookings open. Wait ${holdMinutes} minutes, or message us and we’ll help.`,
      };
    }
    if (result === "enough-tests") {
      return {
        status: "failed",
        message:
          "We’ve had a lot of test bookings today. Please try again tomorrow, or register your interest and we’ll reply about your dates.",
      };
    }
    jar.set(holdCookie, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: holdMinutes * 60,
      path: "/",
    });
    return { status: "pay", checkout: checkoutFor(result) };
  } catch (error) {
    console.error("Booking could not start:", error);
    return {
      status: "failed",
      message:
        "Something went wrong on our side, and you haven’t been charged. Please try again in a minute, or message us.",
    };
  }
}

/** Tells one visitor from another without keeping her address. */
async function visitorId() {
  const list = await headers();
  const address =
    list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0] ?? "";
  return createHash("sha256")
    .update(`${process.env.RAZORPAY_KEY_SECRET ?? process.env.DATABASE_URL}|${address}`)
    .digest("hex")
    .slice(0, 24);
}

/**
 * Called when Razorpay says the guest has paid. If this never runs, because she
 * closed the page, Razorpay's webhook confirms the booking instead.
 */
export async function confirmPayment(
  token: string,
  paymentId: string,
  signature: string,
) {
  const booking = await findBooking(String(token));
  if (
    !booking?.order_id ||
    !isCheckoutSignature(booking.order_id, String(paymentId), String(signature))
  ) {
    return;
  }
  const settled = await settle(await fetchPayment(paymentId));
  if (settled.outcome !== "unpaid") after(() => announce(settled));
}

/** Stands in for a payment while booking is a test. */
export async function practisePayment(token: string) {
  if (!isPractice() || !isBookingOpen) return;
  const booking = await findBooking(String(token));
  if (!booking?.order_id) return;
  const settled = await settle({
    id: booking.order_id.replace("order", "payment"),
    order_id: booking.order_id,
    amount: booking.total,
    currency: "INR",
    status: "captured",
  });
  if (settled.outcome !== "unpaid") after(() => announce(settled));
}

/** Looks for a payment that we haven't heard about. Returns whether there is one. */
export async function lookForPayment(token: string) {
  const booking = await findBooking(String(token));
  if (!booking) return false;
  const settled = await checkPayment(booking);
  if (settled.outcome === "unpaid") return false;
  after(() => announce(settled));
  return true;
}
