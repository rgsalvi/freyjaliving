"use server";

import { after } from "next/server";
import { gifts } from "@/content/sharing";
import { isBookingOpen } from "@/content/site";
import { announceGift } from "@/lib/booking-emails";
import { pickGift, readGift, type GiftErrors } from "@/lib/gifts";

export type GiftState =
  | { status: "idle" }
  | { status: "invalid"; errors: GiftErrors }
  | { status: "failed"; message: string }
  | { status: "picked"; gift: string };

export async function chooseGift(
  _previous: GiftState,
  form: FormData,
): Promise<GiftState> {
  if (!isBookingOpen || !gifts.length) {
    return { status: "failed", message: "Gifts aren’t open yet." };
  }
  const read = readGift(form);
  if (!read.ok) return { status: "invalid", errors: read.errors };
  const { reference, pick } = read;
  try {
    const result = await pickGift(reference, pick);
    if (result === "unknown") {
      return {
        status: "invalid",
        errors: {
          booking:
            "We can’t find an upcoming stay with this number. Check it against your confirmation email.",
        },
      };
    }
    if (result === "full") {
      return {
        status: "failed",
        message:
          "Everyone on this booking has picked a gift. To change yours, use the same Instagram name as before.",
      };
    }
    if (result === "too-many") {
      return {
        status: "failed",
        message:
          "You’ve changed your gift a few times now. Message us and we’ll sort it out.",
      };
    }
    if (result !== "same") after(() => announceGift(result, pick));
    return { status: "picked", gift: pick.gift };
  } catch (error) {
    console.error("Gift not saved:", error);
    return {
      status: "failed",
      message:
        "Something went wrong on our side. Please try again in a minute, or message us.",
    };
  }
}
