import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export type Payment = {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
};

function keys() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  return id && secret ? { id, secret } : null;
}

export const isRazorpayReady = () => keys() !== null;

/**
 * On a preview without Razorpay keys, a marked practice step stands in for the
 * payment. The live site is never a preview, so it can't be booked this way.
 */
export const isPractice = () =>
  process.env.VERCEL_ENV === "preview" && !isRazorpayReady();

/** Test keys never move real money. */
export const isTestMode = () => !keys()?.id.startsWith("rzp_live_");

export const publicKey = () => keys()?.id ?? "";

async function call<T>(
  path: string,
  body?: object,
  headers: Record<string, string> = {},
): Promise<T> {
  const { id, secret } = keys()!;
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.error?.description ?? `Razorpay answered ${response.status}`,
    );
  }
  return data;
}

export async function createOrder(amount: number, reference: string) {
  if (isPractice()) return { id: `practice_order_${randomUUID()}` };
  return call<{ id: string }>("/orders", {
    amount,
    currency: "INR",
    receipt: reference,
    notes: { booking: reference },
  });
}

export const fetchPayment = (id: string) =>
  call<Payment>(`/payments/${encodeURIComponent(id)}`);

export async function paymentsForOrder(orderId: string) {
  if (isPractice()) return [];
  const { items } = await call<{ items: Payment[] }>(
    `/orders/${encodeURIComponent(orderId)}/payments`,
  );
  return items;
}

/** Collects a payment that the bank has approved but Razorpay hasn't taken yet. */
export async function capture(payment: Payment) {
  if (payment.status !== "authorized") return payment;
  try {
    return await call<Payment>(`/payments/${payment.id}/capture`, {
      amount: payment.amount,
      currency: payment.currency,
    });
  } catch (error) {
    // Razorpay may have captured it by itself in the meantime.
    const latest = await fetchPayment(payment.id);
    if (latest.status === "authorized") throw error;
    return latest;
  }
}

/** Sending the same key twice makes one refund, so this is safe to repeat. */
export async function refund(paymentId: string, amount: number, key: string) {
  if (isPractice()) return { id: `practice_refund_${randomUUID()}` };
  return call<{ id: string }>(
    `/payments/${paymentId}/refund`,
    { amount, speed: "normal", receipt: key },
    { "X-Refund-Idempotency": key },
  );
}

function isSignedBy(secret: string, text: string, signature: string) {
  const expected = createHmac("sha256", secret).update(text).digest("hex");
  return (
    signature.length === expected.length &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  );
}

export function isCheckoutSignature(
  orderId: string,
  paymentId: string,
  signature: string,
) {
  const secret = keys()?.secret;
  return Boolean(
    secret && isSignedBy(secret, `${orderId}|${paymentId}`, signature),
  );
}

export function isWebhookSignature(body: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  return Boolean(secret && isSignedBy(secret, body, signature));
}
