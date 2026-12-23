import { after } from "next/server";
import { announce } from "@/lib/booking-emails";
import { refundFailed, settle } from "@/lib/bookings";
import { fetchPayment, isWebhookSignature } from "@/lib/razorpay";

/** Razorpay calls this about payments, even when the guest has closed the page. */
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!isWebhookSignature(body, signature)) {
    return new Response("Not signed by Razorpay", { status: 401 });
  }

  const { event, payload } = JSON.parse(body);
  try {
    if (event === "refund.failed") {
      await refundFailed(payload.refund.entity.id);
    } else if (event === "order.paid" || /^payment\.(authorized|captured)$/.test(event)) {
      // Asks Razorpay for the latest, because events can arrive out of order.
      const settled = await settle(await fetchPayment(payload.payment.entity.id));
      if (settled.outcome !== "unpaid") after(() => announce(settled));
    }
  } catch (error) {
    // Any answer but a success makes Razorpay try again later.
    console.error(`Razorpay's ${event} was not handled:`, error);
    return new Response("Try again later", { status: 500 });
  }
  return new Response("OK");
}
