import type { Booking } from "./bookings";
import { isPractice, isTestMode, publicKey } from "./razorpay";

/** What the browser needs to open Razorpay for one booking. */
export type Checkout = {
  key: string;
  orderId: string;
  token: string;
  amount: number;
  description: string;
  /** In milliseconds, because phones and servers disagree about time zones. */
  expiresAt: number;
  name: string;
  email: string;
  phone: string;
  isTest: boolean;
  /** Shows a practice step instead of opening Razorpay. */
  isPractice: boolean;
};

export function checkoutFor(booking: Booking): Checkout {
  return {
    key: publicKey(),
    orderId: booking.order_id!,
    token: booking.token,
    amount: booking.total,
    description: `Booking ${booking.reference}`,
    expiresAt: booking.expires_at!.getTime(),
    name: booking.name!,
    email: booking.email!,
    phone: booking.phone!.replace(/[^\d+]/g, ""),
    isTest: isTestMode(),
    isPractice: isPractice(),
  };
}
