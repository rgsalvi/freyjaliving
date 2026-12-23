import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { spaces } from "@/content/booking";
import { caption } from "@/content/sharing";
import {
  announceCancellation,
  announceLatePayment,
  announceMove,
  emailConfirmation,
  emailTeam,
} from "./booking-emails";
import type { Booking } from "./bookings";
import { addDays } from "./enquiry";
import { todayInIndia } from "./stays";

vi.mock("./bookings", () => ({ markEmailed: vi.fn() }));

const arrival = addDays(todayInIndia(), 60);
const booking = {
  id: 1,
  reference: "FL-TEST12",
  token: "token",
  status: "confirmed",
  space: spaces[0].id,
  place: "Whole of Marigold",
  beds: [],
  arrival,
  departure: addDays(arrival, 9),
  women: 2,
  name: "Asha <b>Rao</b>",
  email: "asha@example.com",
  phone: "+91 98765 43210",
  message: 'Late arrival.\n<img src="x">',
  total: 1_234_500,
  gst: 58_786,
  payment_id: "pay_1",
  refund_amount: 1_234_500,
  refund_status: "sent",
  refund_problem: null,
} as unknown as Booking;

type Sent = {
  to: string[];
  subject: string;
  text: string;
  html: string;
  attachments: { content_id: string; content: string }[];
};
let sent: Sent[];

beforeEach(() => {
  sent = [];
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubGlobal("fetch", async (_: string, { body }: { body: string }) => {
    sent.push(JSON.parse(body));
    return Response.json({ id: "1" });
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("booking emails", () => {
  it("welcomes the guest, in a designed and a plain version", async () => {
    await emailConfirmation(booking);
    const [{ to, html, text }] = sent;
    expect(to).toEqual(["asha@example.com"]);
    for (const version of [html, text]) {
      expect(version).toContain("We’ll have the kettle on, Asha.");
      expect(version).toContain("FL-TEST12");
      expect(version).toContain("₹12,345, including GST");
      expect(version).toContain("9 nights");
      expect(version).toContain("full refund");
      expect(version).toContain("/booking?id=token");
    }
    expect(text).not.toMatch(/<[a-z]/);
  });

  it("says in every email that a test is a test", async () => {
    await emailConfirmation(booking);
    await emailTeam(booking);
    await announceCancellation(booking);
    for (const { subject, html, text } of sent) {
      expect(subject).toMatch(/^Test: /);
      for (const version of [html, text]) {
        expect(version).toContain("Nothing was charged and no stay is reserved.");
      }
    }
  });

  it("says nothing about tests once payments are live", async () => {
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_x");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "secret");
    await emailConfirmation(booking);
    await emailTeam(booking);
    for (const { subject, html, text } of sent) {
      expect(subject + html + text).not.toMatch(/\btest\b/i);
      expect(text).toContain("Paid: ₹12,345");
    }
  });

  it("offers the gift only for a real stay, and never says when or where", async () => {
    await emailConfirmation(booking);
    expect(sent[0].text).toContain("A preview: once booking opens");
    expect(sent[0].text).not.toContain("waiting for you");
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_x");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "secret");
    await emailConfirmation(booking);
    expect(sent[1].text).toContain("a little welcome gift waiting for you");
    expect(sent[1].html).toContain('/coming-to-freyja"');
    expect(caption).toContain("@freyjaliving");
    expect(caption).not.toMatch(/marigold|enso|siolim|\d/i);
  });

  it("gives guests buttons to reach us about their booking", async () => {
    await emailConfirmation(booking);
    await announceMove(booking);
    await announceCancellation(booking);
    for (const { html } of sent) {
      expect(html).toMatch(/href="https:\/\/wa\.me\/\d+\?text=[^"]*FL-TEST12/);
      expect(html).toMatch(/href="tel:\+\d+"/);
      expect(html).toMatch(/href="mailto:[^"]*Booking%20FL-TEST12"/);
      expect(html).toContain('href="https://www.instagram.com/freyjaliving/"');
    }
  });

  it("leaves out a name that an email app could turn into a link", async () => {
    await emailConfirmation({ ...booking, name: "win.example.com now" });
    expect(sent[0].text).toContain("We’ll have the kettle on.");
    expect(sent[0].html).not.toContain("example.com");
  });

  it("doesn't offer refund dates that have passed", async () => {
    await emailConfirmation({ ...booking, arrival: addDays(todayInIndia(), 5) });
    expect(sent[0].text).not.toContain("full refund");
    expect(sent[0].text).not.toContain("refund half");
  });

  it("gives the team what they need to reach her", async () => {
    await emailTeam(booking);
    const [{ html, text }] = sent;
    expect(html).toContain('href="tel:+919876543210"');
    expect(html).toContain('href="https://wa.me/919876543210"');
    expect(text).toContain("Phone: +91 98765 43210");
    expect(text).toContain("including ₹587.86 GST");
  });

  it("shows what a guest typed as text, never as HTML", async () => {
    await emailTeam(booking);
    expect(sent[0].html).not.toContain("<b>Rao");
    expect(sent[0].html).not.toContain('<img src="x">');
    expect(sent[0].html).toContain("Late arrival.<br>&#60;img");
  });

  it("carries every picture it shows, and stays under Gmail's cut-off", async () => {
    await emailConfirmation(booking);
    await emailTeam(booking);
    await announceMove(booking);
    await announceCancellation(booking);
    await announceLatePayment(booking);
    expect(sent).toHaveLength(6);
    for (const { html, attachments } of sent) {
      const shown = [...html.matchAll(/cid:(\w+)/g)].map(([, id]) => id);
      expect(attachments.map(({ content_id }) => content_id).sort()).toEqual(
        shown.sort(),
      );
      expect(attachments.every(({ content }) => content.length > 1000)).toBe(true);
      expect(Buffer.byteLength(html)).toBeLessThan(90_000);
    }
  });
});
