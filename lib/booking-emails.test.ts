import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { spaces } from "@/content/booking";
import { caption, gifts } from "@/content/sharing";
import {
  announceCancellation,
  announceGift,
  announceLatePayment,
  announceMove,
  emailConfirmation,
  emailTeam,
} from "./booking-emails";
import type { Booking } from "./bookings";
import { addDays } from "./enquiry";
import { inbox } from "./inbox";
import { todayInIndia } from "./stays";

vi.mock("./bookings", () => ({ markEmailed: vi.fn() }));

const arrival = addDays(todayInIndia(), 60);
const booking = {
  id: 1,
  is_test: true,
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
  reply_to?: string;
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
    await emailConfirmation({ ...booking, is_test: false });
    await emailTeam({ ...booking, is_test: false });
    for (const { subject, html, text } of sent) {
      expect(subject + html + text).not.toMatch(/\btest\b/i);
      expect(text).toContain("Paid: ₹12,345");
    }
  });

  it("treats a stay agreed by phone as real while booking is a test", async () => {
    const stay = {
      ...booking,
      is_test: false,
      total: 0,
      payment_id: null,
      refund_amount: 0,
    };
    await emailConfirmation(stay);
    await announceMove(stay);
    await announceCancellation(stay);
    for (const { subject, html, text } of sent) {
      expect(decodeURIComponent(subject + text)).not.toMatch(
        /\btest\b|receipt|₹/i,
      );
      expect(html).not.toMatch(/\btest\b|test%20|receipt|₹/i);
    }
    // The post can't be shared yet, so it isn't offered.
    expect(sent[0].text).not.toContain("/coming-to-freyja");
  });

  it("offers the gift only for a real stay, and never says when or where", async () => {
    await emailConfirmation(booking);
    expect(sent[0].text).toContain("A preview: once booking opens");
    expect(sent[0].text).toContain("Test bookings don’t earn one.");
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_x");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "secret");
    await emailConfirmation({ ...booking, is_test: false });
    expect(sent[1].text).toContain("then pick a welcome gift from us");
    for (const { name } of gifts) expect(sent[1].html).toContain(name);
    expect(sent[1].html).toContain('/coming-to-freyja?booking=FL-TEST12"');
    expect(caption).toContain("@freyjaliving");
    expect(caption).not.toMatch(/marigold|enso|siolim|\d/i);
  });

  it("tells the team which gift a guest picked", async () => {
    const pick = { name: "Meera", instagram: "meera.w", gift: "A surf lesson" };
    await announceGift(booking, pick);
    expect(sent[0].subject).toBe("Test: A surf lesson for Meera, FL-TEST12");
    expect(sent[0].text).toContain("Instagram: @meera.w");
    expect(sent[0].text).toContain("no gift to give");
    expect(sent[0].html).toContain('href="https://www.instagram.com/meera.w/"');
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

  it("shows guests the public address, and sends the team’s to the inbox", async () => {
    await emailConfirmation(booking);
    await emailTeam(booking);
    const [guest, team] = sent;
    for (const version of [guest.html, guest.text]) {
      expect(version).toContain("info@freyjaliving.com");
      expect(version).not.toContain(inbox);
    }
    expect(guest.reply_to).toBe("info@freyjaliving.com");
    expect(team.to).toEqual([inbox]);
  });

  it("asks what she needs, with a WhatsApp message ready to fill in", async () => {
    const messageIn = ({ text }: Sent) =>
      new URL(text.match(/Tell us on WhatsApp: (\S+)/)![1]).searchParams.get("text");
    await emailConfirmation(booking);
    expect(sent[0].text).toContain("Soft or hard pillows?");
    expect(sent[0].text).toContain("Tell us for each of you.");
    expect(messageIn(sent[0])).toMatch(/^Hi Freyja, it’s Asha, test booking FL-TEST12\./);
    await emailConfirmation({ ...booking, is_test: false, women: 1, name: null });
    expect(sent[1].text).not.toContain("Tell us for each of you.");
    expect(messageIn(sent[1])).toMatch(/^Hi Freyja, this is about booking FL-TEST12\./);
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
