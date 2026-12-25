import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CheckoutPanel } from "@/components/checkout";
import { TestNotice } from "@/components/test-notice";
import { PaymentCheck } from "@/components/payment-check";
import { business, findSpace } from "@/content/booking";
import { checkIn, checkOut } from "@/content/policies";
import { enquiryPath, site, whatsappLinkWith } from "@/content/site";
import { placeName } from "@/lib/booking-emails";
import { findBooking, type Booking } from "@/lib/bookings";
import { checkoutFor } from "@/lib/checkout";
import { isDatabaseReady } from "@/lib/db";
import { isTestMode } from "@/lib/razorpay";
import { formatDate, money, refundDates, todayInIndia } from "@/lib/stays";

export const metadata: Metadata = {
  title: "Your Booking",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function BookingPage({ searchParams }: PageProps<"/booking">) {
  return (
    <section className="page-intro page-end wrap">
      <Suspense fallback={<h1>Finding your booking.</h1>}>
        <BookingDetails searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function BookingDetails({
  searchParams,
}: Pick<PageProps<"/booking">, "searchParams">) {
  const { id: token } = await searchParams;
  const booking =
    typeof token === "string" && isDatabaseReady()
      ? ((await findBooking(token)) ??
        // A stay agreed with us while booking is still a test.
        (isTestMode() ? await findBooking(token, "real") : undefined))
      : undefined;
  if (!booking?.email || booking.status === "blocked") notFound();

  if (booking.status === "confirmed") return <Confirmed booking={booking} />;
  if (booking.status === "cancelled") return <Cancelled booking={booking} />;
  const isHeld =
    booking.status === "hold" &&
    booking.order_id !== null &&
    booking.expires_at! > new Date();
  return (
    <>
      <PaymentCheck token={booking.token} />
      <h1>We haven’t received a payment for this booking.</h1>
      <TestNotice />
      <p>
        If you’ve just paid, this page will update by itself in a moment. If it
        doesn’t, message us and quote {booking.reference}.
      </p>
      {isHeld ? (
        <CheckoutPanel checkout={checkoutFor(booking)} />
      ) : (
        <p>
          We’re no longer holding this space.{" "}
          <Link href="/book">Choose your dates again</Link> to see what’s free.
        </p>
      )}
    </>
  );
}

function Confirmed({ booking }: { booking: Booking }) {
  const { full, half } = refundDates(booking.arrival);
  const today = todayInIndia();
  const whatsapp = whatsappLinkWith(
    `Hello, this is about my booking ${booking.reference}.`,
  );
  const isTest = booking.is_test;
  const hasLeft = booking.departure <= today;
  return (
    <>
      <h1>
        {isTest ? "Your test booking went through." : "Your stay is booked."}
      </h1>
      {isTest && <TestNotice />}
      <p className="lead">
        {hasLeft
          ? `Thank you for staying with us, ${booking.name}.`
          : isTest
            ? `Thank you, ${booking.name}. This is what you’ll see when you book for real.`
            : `Thank you, ${booking.name}. We look forward to welcoming you on ${formatDate(booking.arrival)}.`}
      </p>
      <div className="receipt">
        <div>
          <h2>Your stay</h2>
          <dl className="summary-list">
            <Row name="Booking">{booking.reference}</Row>
            <Row name="Where">
              {placeName(booking)}
              {booking.beds.length === 1 && (
                <span className="summary-note">
                  You share this bedroom with one other woman.
                </span>
              )}
            </Row>
            <Row name="Arriving">
              {formatDate(booking.arrival)}, from {checkIn}
            </Row>
            <Row name="Leaving">
              {formatDate(booking.departure)}, by {checkOut}
            </Row>
            {booking.women && <Row name="Women">{booking.women}</Row>}
          </dl>
        </div>
        {booking.total > 0 && <Receipt booking={booking} />}
      </div>
      {!hasLeft && (
        <>
          <h2>Before you arrive</h2>
          <p>
            We’ll send you the address and how to reach us at any hour. Please
            bring a government photo ID, or your passport and visa if you’re
            visiting from abroad.
          </p>
          <h2>If your plans change</h2>
          <p>
            {today <= full
              ? `Cancel by ${formatDate(full)} for a full refund, or by ${formatDate(half)} for half.`
              : today <= half
                ? `Cancel by ${formatDate(half)} for a 50% refund.`
                : "It’s less than 2 weeks until your stay, so there’s no refund if you cancel."}{" "}
            To cancel or ask about other dates, message us and quote{" "}
            {booking.reference}.
          </p>
        </>
      )}
      <div className="actions">
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener" className="button">
            Message us on WhatsApp
          </a>
        )}
        {site.contact.email && (
          <a
            href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Booking ${booking.reference}`)}`}
            className="text-link"
          >
            Email us
          </a>
        )}
      </div>
    </>
  );
}

function Receipt({ booking }: { booking: Booking }) {
  return (
    <div>
      <h2>{booking.is_test ? "Sample receipt" : "Payment receipt"}</h2>
      <dl className="summary-list">
        <Row name="Stay">
          {money(booking.subtotal)}
          <span className="summary-note">
            {findSpace(booking.space)?.label},{" "}
            {booking.subtotal / booking.per_night} nights at{" "}
            {money(booking.per_night)}
          </span>
        </Row>
        <Row name="GST">
          {money(booking.gst)}
          <span className="summary-note">{booking.gst_percent}%</span>
        </Row>
        <div className="summary-total">
          <dt>{booking.is_test ? "Total" : "Total paid"}</dt>
          <dd>{money(booking.total)}</dd>
        </div>
        {booking.paid_at && (
          <Row name="Paid on">{formatDate(todayInIndia(booking.paid_at))}</Row>
        )}
        {booking.payment_id && (
          <Row name="Payment">
            <span className="long-id">{booking.payment_id}</span>
          </Row>
        )}
        {business.legalName && <Row name="Paid to">{business.legalName}</Row>}
        {business.gstin && <Row name="GSTIN">{business.gstin}</Row>}
      </dl>
    </div>
  );
}

function Cancelled({ booking }: { booking: Booking }) {
  return (
    <>
      <h1>This booking is cancelled.</h1>
      {booking.is_test && <TestNotice />}
      <p className="lead">
        {booking.reference}, {placeName(booking)}, from{" "}
        {formatDate(booking.arrival)} to {formatDate(booking.departure)}.
      </p>
      {booking.refund_amount > 0 && (
        <p>
          {booking.is_test
            ? `In a real booking, we’d refund ${money(booking.refund_amount)}.`
            : booking.refund_status === "sent"
              ? `We’ve sent your refund of ${money(booking.refund_amount)}. It usually reaches you within 5 to 7 working days.`
              : `We’re arranging your refund of ${money(booking.refund_amount)}.`}
        </p>
      )}
      <p>
        {isTestMode() && !booking.is_test ? (
          <Link href={enquiryPath}>Ask us about other dates</Link>
        ) : (
          <Link href="/book">See what’s free for other dates</Link>
        )}
        , or <Link href="/contact">write to us</Link>.
      </p>
    </>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}
