"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { confirmPayment, practisePayment } from "@/app/book/actions";
import { site, whatsappLinkWith } from "@/content/site";
import type { Checkout } from "@/lib/checkout";
import { money } from "@/lib/stays";

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: object) => { open(): void; close(): void };
  }
}

let script: Promise<void> | undefined;

function loadRazorpay() {
  script ??= new Promise((resolve, reject) => {
    const element = document.createElement("script");
    element.src = "https://checkout.razorpay.com/v1/checkout.js";
    element.onload = () => resolve();
    element.onerror = () => {
      script = undefined;
      element.remove();
      reject(new Error("Razorpay did not load"));
    };
    document.head.append(element);
  });
  return script;
}

/** Opens Razorpay's payment window, and again if the guest closes it unpaid. */
export function CheckoutPanel({
  checkout,
  onRestart,
}: {
  checkout: Checkout;
  /** Opens the window straight away and offers a way back to the form. */
  onRestart?: () => void;
}) {
  const router = useRouter();
  const [state, setState] = useState<
    "opening" | "closed" | "paid" | "expired" | "unavailable"
  >(onRestart ? "opening" : "closed");
  const panel = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  const open = useCallback(async () => {
    const secondsLeft = Math.floor((checkout.expiresAt - Date.now()) / 1000);
    if (secondsLeft < 60) return setState("expired");
    if (checkout.isPractice) return setState("closed");
    setState("opening");
    try {
      await loadRazorpay();
      new window.Razorpay!({
        key: checkout.key,
        order_id: checkout.orderId,
        amount: checkout.amount,
        currency: "INR",
        name: site.name,
        description: checkout.description,
        prefill: {
          name: checkout.name,
          email: checkout.email,
          contact: checkout.phone,
        },
        theme: { color: "#4a1622" },
        timeout: secondsLeft - 30,
        modal: { ondismiss: () => setState("closed"), confirm_close: true },
        handler: async (response: RazorpayResponse) => {
          setState("paid");
          // The booking page looks for the payment again, so it's safe to go on.
          await confirmPayment(
            checkout.token,
            response.razorpay_payment_id,
            response.razorpay_signature,
          ).catch(() => {});
          router.push(`/booking?id=${checkout.token}`);
        },
      }).open();
    } catch {
      setState("unavailable");
    }
  }, [checkout, router]);

  async function practise() {
    setState("paid");
    await practisePayment(checkout.token).catch(() => {});
    router.push(`/booking?id=${checkout.token}`);
  }

  useEffect(() => {
    if (!onRestart || opened.current) return;
    opened.current = true;
    // The form above was taller, so the page has to move back up to this.
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "center", behavior: "instant" });
    void open();
  }, [onRestart, open]);

  const until = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(checkout.expiresAt);
  const whatsapp = whatsappLinkWith(
    `Hello, I need help paying for ${checkout.description.toLowerCase()}.`,
  );

  return (
    <div className="form-sent" ref={panel} tabIndex={-1} role="status">
      {state === "paid" ? (
        <>
          <h2>Thank you. We’re confirming your booking.</h2>
          <p>Please keep this page open for a moment.</p>
        </>
      ) : state === "expired" ? (
        <>
          <h2>We’re no longer holding this space.</h2>
          <p>
            You haven’t been charged. Choose your dates again to see what’s
            free.
          </p>
        </>
      ) : (
        <>
          {checkout.isPractice ? (
            <>
              <h2>This is where you’d pay.</h2>
              <p>
                In a real booking, we’d hold your space while Razorpay takes
                your payment.
              </p>
              <p className="test-note">
                This is a test. Nothing is charged and no stay is reserved.
              </p>
            </>
          ) : (
            <>
              <h2>Your space is held while you pay.</h2>
              <p suppressHydrationWarning>
                We’re keeping it for you until {until}. Your booking is
                confirmed once your payment goes through.
              </p>
              {checkout.isTest && (
                <p className="test-note">
                  This is a test. Use Razorpay’s test cards. Nothing is charged
                  and no stay is reserved.
                </p>
              )}
            </>
          )}
          {state === "unavailable" && (
            <p className="field-error" role="alert">
              The payment window didn’t open. Check your connection and try
              again.
            </p>
          )}
          <button
            className="button"
            type="button"
            aria-disabled={state === "opening"}
            onClick={() => {
              if (state === "opening") return;
              void (checkout.isPractice ? practise() : open());
            }}
          >
            {state === "opening"
              ? "Opening payment"
              : checkout.isPractice
                ? `Pretend to pay ${money(checkout.amount)}`
                : `Pay ${money(checkout.amount)}`}
          </button>
        </>
      )}
      {state !== "paid" && (
        <div className="actions">
          {onRestart ? (
            <button type="button" className="link-button" onClick={onRestart}>
              Change your stay
            </button>
          ) : (
            state === "expired" && (
              <a href="/book" className="text-link">
                Choose dates again
              </a>
            )
          )}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener" className="text-link">
              Get help on WhatsApp
            </a>
          )}
        </div>
      )}
    </div>
  );
}
