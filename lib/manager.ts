import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { managerEmail } from "./booking-emails";
import { database, isDatabaseReady, tables, visitorLedger, type Ledger } from "./db";
import { sendEmail } from "./email";
import { render } from "./email-design";
import { deploymentUrl } from "./site-url";

const sessionCookie = "freyja-manager";
const linkMinutes = 15;
const sessionDays = 30;
const linksPerHour = 5;

// Only a hash is stored, so a copy of the database can't be used to sign in.
const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const newKey = () => randomBytes(32).toString("base64url");

/**
 * Emails a sign-in link. It only ever goes to Freyja's own inbox, so whoever can
 * read that inbox can manage bookings, and nobody else can.
 */
export async function emailSignInLink() {
  const sql = await database();
  const { signIns } = tables(visitorLedger());
  const key = newKey();
  const added = await sql.begin(async (transaction) => {
    await transaction`select pg_advisory_xact_lock(7412)`;
    await transaction`
      delete from ${transaction(signIns)}
      where expires_at < now() - interval '1 hour'`;
    const [{ count }] = await transaction<{ count: number }[]>`
      select count(*)::int as count from ${transaction(signIns)}
      where kind = 'link' and created_at > now() - interval '1 hour'`;
    if (count >= linksPerHour) return false;
    await transaction`
      insert into ${transaction(signIns)} (hash, kind, expires_at)
      values (${hash(key)}, 'link', ${new Date(Date.now() + linkMinutes * 60_000)})`;
    return true;
  });
  if (!added) return false;
  await sendEmail({
    to: managerEmail(),
    subject: "Sign in to your bookings",
    ...render({
      audience: "team",
      preview: `Your link works once, for ${linkMinutes} minutes.`,
      title: "Here’s your way in.",
      parts: [
        { type: "text", text: "Open your bookings to see who’s coming, change dates or close a room." },
        {
          type: "button",
          link: {
            label: "Open your bookings",
            href: `${deploymentUrl}/manage/sign-in?key=${key}`,
          },
        },
        {
          type: "text",
          text: `This link works once, for ${linkMinutes} minutes. If you didn’t ask for it, you can ignore this email.`,
        },
      ],
    }),
  });
  return true;
}

/** Uses up a sign-in link and starts a session. */
export async function signInWith(key: string) {
  const sql = await database();
  const { signIns } = tables(visitorLedger());
  // Marked as used instead of deleted, so it still counts towards the hourly limit.
  const [link] = await sql`
    update ${sql(signIns)} set expires_at = now()
    where hash = ${hash(key)} and kind = 'link' and expires_at > now()
    returning hash`;
  if (!link) return false;
  const session = newKey();
  const maxAge = sessionDays * 24 * 60 * 60;
  await sql`
    insert into ${sql(signIns)} (hash, kind, expires_at)
    values (${hash(session)}, 'session', ${new Date(Date.now() + maxAge * 1000)})`;
  (await cookies()).set(sessionCookie, session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge,
    path: "/",
  });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const session = jar.get(sessionCookie)?.value;
  if (session) {
    const sql = await database();
    await sql`delete from ${sql(tables(visitorLedger()).signIns)} where hash = ${hash(session)}`;
  }
  jar.delete(sessionCookie);
}

/** Real bookings, unless the tests are asked for while booking is one. */
export const chooseLedger = (show: unknown): Ledger =>
  show === "test" ? visitorLedger() : "real";

/** Sends anyone who isn't signed in to the sign-in page. Call before every read or change. */
export async function requireManager() {
  const session = (await cookies()).get(sessionCookie)?.value;
  if (session && isDatabaseReady()) {
    const sql = await database();
    const [found] = await sql`
      select hash from ${sql(tables(visitorLedger()).signIns)}
      where hash = ${hash(session)} and kind = 'session' and expires_at > now()`;
    if (found) return;
  }
  redirect("/manage/sign-in");
}
