import postgres from "postgres";
import { isTestMode } from "./razorpay";

const asText = {
  to: 1082,
  from: [1082],
  serialize: (value: string) => value,
  parse: (value: string) => value,
};

function connect(url: string) {
  return postgres(url, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    // Needed for Neon's pooled connections.
    prepare: false,
    onnotice: () => {},
    // Dates stay as "2027-01-15" instead of becoming a time in some time zone.
    types: { date: asText },
  });
}

type Sql = ReturnType<typeof connect>;
export type Transaction = postgres.TransactionSql<{ date: string }>;

const shared = globalThis as { freyjaDb?: { sql: Sql; ready: Set<string> } };

export const isDatabaseReady = () => Boolean(process.env.DATABASE_URL);

/**
 * Real and test bookings are kept in their own tables, so a test never takes a
 * real space, and a real stay never gets in a tester's way.
 */
export type Ledger = "real" | "test";

/** Where visitors' own bookings go. Without live Razorpay keys, they're tests. */
export const visitorLedger = (): Ledger => (isTestMode() ? "test" : "real");

export const ledgerOf = ({ is_test }: { is_test: boolean }): Ledger =>
  is_test ? "test" : "real";

export function tables(ledger: Ledger) {
  const schema = ledger === "test" ? "booking_test" : "booking_live";
  return {
    schema,
    bookings: `${schema}.bookings`,
    bedNights: `${schema}.bed_nights`,
    signIns: `${schema}.sign_ins`,
    gifts: `${schema}.gifts`,
    quarters: `${schema}.quarters`,
  };
}

/** Connects, and creates the tables the first time. */
export async function database(ledger = visitorLedger()) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL in Vercel.");
  shared.freyjaDb ??= { sql: connect(url), ready: new Set() };
  const { sql, ready } = shared.freyjaDb;
  const { schema } = tables(ledger);
  if (!ready.has(schema)) {
    await sql.begin((transaction) => createTables(transaction, ledger));
    ready.add(schema);
  }
  return sql;
}

async function createTables(sql: Transaction, ledger: Ledger) {
  const { schema, bookings, bedNights, signIns, gifts, quarters } =
    tables(ledger);
  await sql`select pg_advisory_xact_lock(7410)`;
  await sql`create schema if not exists ${sql(schema)}`;
  await sql`
    create table if not exists ${sql(bookings)} (
      id integer generated always as identity primary key,
      reference text not null unique,
      token text not null unique,
      status text not null
        check (status in ('hold', 'confirmed', 'blocked', 'expired', 'cancelled')),
      space text,
      place text not null,
      beds text[] not null,
      arrival date not null,
      departure date not null check (departure > arrival),
      women integer,
      name text,
      email text,
      phone text,
      message text,
      per_night integer not null default 0,
      subtotal integer not null default 0,
      gst_percent integer not null default 0,
      gst integer not null default 0,
      total integer not null default 0,
      order_id text unique,
      payment_id text unique,
      paid_at timestamptz,
      refund_amount integer not null default 0,
      refund_id text,
      refund_status text check (refund_status in ('pending', 'sent', 'failed')),
      refund_problem text,
      visitor text,
      expires_at timestamptz,
      emailed_at timestamptz,
      cancelled_at timestamptz,
      created_at timestamptz not null default now()
    )`;
  await sql`
    alter table ${sql(bookings)}
    add column if not exists team_emailed_at timestamptz`;
  // For stays agreed elsewhere: the price in paise, before GST.
  await sql`
    alter table ${sql(bookings)} add column if not exists agreed integer`;
  // So that a booking says which kind it is, wherever it's used.
  await sql`
    alter table ${sql(bookings)}
    add column if not exists is_test boolean not null default ${sql.unsafe(String(ledger === "test"))}`;
  // The key means no bed can ever be given to two bookings on the same night.
  await sql`
    create table if not exists ${sql(bedNights)} (
      bed text not null,
      night date not null,
      booking_id integer not null references ${sql(bookings)} (id),
      primary key (bed, night)
    )`;
  await sql`
    create table if not exists ${sql(signIns)} (
      hash text primary key,
      kind text not null check (kind in ('link', 'session')),
      created_at timestamptz not null default now(),
      expires_at timestamptz not null
    )`;
  // The gift's name is kept as she chose it, in case the menu changes later.
  await sql`
    create table if not exists ${sql(gifts)} (
      booking_id integer not null references ${sql(bookings)} (id),
      instagram text not null,
      name text not null,
      gift text not null,
      picks integer not null default 1,
      primary key (booking_id, instagram)
    )`;
  // What the bookings can't tell us about a quarter. Costs are in rupees.
  await sql`
    create table if not exists ${sql(quarters)} (
      id text primary key,
      costs jsonb not null default '{}',
      shared_cost integer,
      sent_by_friends integer,
      loved text not null default '',
      missed text not null default '',
      next text not null default ''
    )`;
}
