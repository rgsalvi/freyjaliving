import { gifts } from "@/content/sharing";
import type { Booking } from "./bookings";
import { database, tables } from "./db";
import { todayInIndia } from "./stays";

export type GiftPick = {
  name: string;
  instagram: string;
  gift: string;
  /** Her answer to the gift's question, such as her phone model. */
  detail: string | null;
};

export type GiftField = "booking" | "name" | "instagram" | "gift" | "detail";
export type GiftErrors = Partial<Record<GiftField, string>>;

/** How often one guest can change her mind. Each time emails the team. */
const picksPerGuest = 5;

export function readGift(
  form: FormData,
):
  | { ok: true; reference: string; pick: GiftPick }
  | { ok: false; errors: GiftErrors } {
  const text = (name: string, max: number) =>
    String(form.get(name) ?? "")
      .trim()
      .slice(0, max);
  const reference = text("booking", 20).toUpperCase();
  const name = text("name", 80).replace(/\s+/g, " ");
  // Accepts "@asha", "asha" or a link to her profile.
  const instagram = text("instagram", 200)
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?].*$/, "")
    .toLowerCase();
  const gift = gifts.find((item) => item.name === form.get("gift"));

  const detail = gift?.question
    ? text("detail", 80).replace(/\s+/g, " ")
    : null;

  const errors: GiftErrors = {};
  if (!gift) errors.gift = "Pick the gift you’d like.";
  if (gift?.question && !detail) errors.detail = gift.question.missing;
  if (!name) errors.name = "Tell us your name.";
  if (!/^[a-z0-9._]{1,30}$/.test(instagram)) {
    errors.instagram = "Enter your Instagram name, such as @asha.";
  }
  if (!/^FL-[A-Z0-9]{6}$/.test(reference)) {
    errors.booking = "Enter your booking number. It starts with FL, and it’s in your confirmation email.";
  }
  if (!gift || Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    reference,
    pick: { name, instagram, gift: gift.name, detail },
  };
}

/**
 * Records one gift for each woman on a booking, told apart by their Instagram
 * names. Picking again changes the gift.
 */
export async function pickGift(
  reference: string,
  { name, instagram, gift, detail }: GiftPick,
): Promise<Booking | "unknown" | "full" | "too-many" | "same"> {
  const sql = await database();
  const names = tables();
  return sql.begin(async (transaction) => {
    // Locking the booking keeps two women from taking the last gift at once.
    const [booking] = await transaction<Booking[]>`
      select * from ${transaction(names.bookings)}
      where reference = ${reference} and status = 'confirmed'
        and departure > ${todayInIndia()}
      for update`;
    if (!booking) return "unknown" as const;
    const picked = await transaction<(GiftPick & { picks: number })[]>`
      select name, instagram, gift, detail, picks from ${transaction(names.gifts)}
      where booking_id = ${booking.id}`;
    const hers = picked.find((item) => item.instagram === instagram);
    if (hers?.gift === gift && hers.detail === detail) {
      return "same" as const;
    }
    if (hers && hers.picks >= picksPerGuest) return "too-many" as const;
    // Bookings added by hand don't say how many women are coming.
    if (!hers && picked.length >= (booking.women ?? booking.beds.length)) {
      return "full" as const;
    }
    await transaction`
      insert into ${transaction(names.gifts)} as gifts
        (booking_id, instagram, name, gift, detail)
      values (${booking.id}, ${instagram}, ${name}, ${gift}, ${detail})
      on conflict (booking_id, instagram) do update
      set name = excluded.name, gift = excluded.gift,
        detail = excluded.detail, picks = gifts.picks + 1`;
    return booking;
  });
}

/** The gifts picked on these bookings, by booking. */
export async function giftsFor(bookings: Booking[]) {
  const sql = await database();
  const picks = await sql<(GiftPick & { booking_id: number })[]>`
    select booking_id, name, instagram, gift, detail from ${sql(tables().gifts)}
    where booking_id = any(${bookings.map(({ id }) => id)}::int[])
    order by name`;
  return Map.groupBy(picks, ({ booking_id }) => booking_id);
}
