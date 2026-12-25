import type { Booking } from "./bookings";
import { database, tables } from "./db";
import { noNotes, type QuarterNotes } from "./numbers";

/** Everything the numbers are made from, up to this day. */
export async function bookingsBefore(day: string) {
  const sql = await database();
  return [
    ...(await sql<Booking[]>`
      select * from ${sql(tables().bookings)}
      where arrival < ${day} and status in ('confirmed', 'blocked', 'cancelled')
      order by arrival, id`),
  ];
}

export async function readNotes(id: string): Promise<QuarterNotes> {
  const sql = await database();
  const [notes] = await sql<QuarterNotes[]>`
    select costs, shared_cost, sent_by_friends, loved, missed, next
    from ${sql(tables().quarters)} where id = ${id}`;
  return notes ?? noNotes;
}

export async function saveNotes(id: string, notes: QuarterNotes) {
  const sql = await database();
  const row = { ...notes, costs: sql.json(notes.costs) };
  await sql`
    insert into ${sql(tables().quarters)} ${sql({ id, ...row })}
    on conflict (id) do update set ${sql(row)}`;
}
