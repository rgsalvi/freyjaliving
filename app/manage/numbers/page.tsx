import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CopyText } from "@/components/copy-text";
import { LedgerSwitch } from "@/components/ledger-switch";
import { ManageForm } from "@/components/manage-form";
import { homes } from "@/content/homes";
import type { Ledger } from "@/lib/db";
import { manageUrl } from "@/lib/manage-url";
import { chooseLedger, requireManager } from "@/lib/manager";
import {
  chooseQuarter,
  leftOver,
  percentFull,
  quarterNumbers,
  stillToAdd,
  updateText,
  type HomeNumbers,
  type Numbers,
  type Quarter,
  type QuarterNotes,
} from "@/lib/numbers";
import { bookingsBefore, readNotes } from "@/lib/quarters";
import { money, todayInIndia } from "@/lib/stays";
import { saveQuarter } from "../actions";

export const metadata: Metadata = {
  title: "Your Numbers",
  robots: { index: false, follow: false },
};

export default function NumbersPage({
  searchParams,
}: PageProps<"/manage/numbers">) {
  return (
    <div className="manage wrap page-end">
      <Suspense fallback={<h1>Your numbers</h1>}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Dashboard({
  searchParams,
}: Pick<PageProps<"/manage/numbers">, "searchParams">) {
  await requireManager();

  const today = todayInIndia();
  const { quarter: asked, show } = await searchParams;
  const ledger = chooseLedger(show);
  const path = "/manage/numbers";
  const { quarter, earlier, later } = chooseQuarter(
    asked,
    today,
  );
  const [bookings, notes] = await Promise.all([
    bookingsBefore(quarter.end, ledger),
    readNotes(quarter.id, ledger),
  ]);
  const numbers = quarterNumbers(quarter, bookings, notes);
  const before = earlier && quarterNumbers(earlier, bookings);
  const missing = stillToAdd(quarter, numbers, notes, today);
  const letter = updateText(quarter, numbers, before, notes);

  return (
    <>
      <div className="manage-head">
        <h1>Your numbers</h1>
        <Link href={manageUrl(ledger)}>Your bookings</Link>
      </div>
      <LedgerSwitch ledger={ledger} path={path} quarter={quarter.id} />
      {ledger === "test" && (
        <p className="test-note">
          These are practice numbers, made from test bookings. Real ones are
          kept apart, and nothing you write here counts in them.
        </p>
      )}
      <div className="manage-head">
        <h2>{quarter.label}</h2>
        <nav className="actions" aria-label="Quarter">
          {earlier && (
            <Link href={manageUrl(ledger, { path, quarter: earlier.id })}>
              Earlier
            </Link>
          )}
          {later && (
            <Link href={manageUrl(ledger, { path, quarter: later.id })}>
              Later
            </Link>
          )}
        </nav>
      </div>
      {today < quarter.end && (
        <p>
          This quarter isn’t over. The numbers cover all of it, with every stay
          booked so far.
        </p>
      )}

      <section>
        <h2>How full we are</h2>
        <div className="numbers-homes">
          {numbers.homes.map((item) => (
            <HowFull
              key={item.home.slug}
              item={item}
              before={before?.homes.find(({ home }) => home === item.home)}
            />
          ))}
        </div>
        <p className="field-hint">
          Counted in beds, night by night, from the day each one opens. A whole
          bedroom counts as two beds, even for one woman. Beds you’ve closed
          aren’t counted.
        </p>
      </section>

      <WhoCame numbers={numbers} notes={notes} />
      <PayingItsWay numbers={numbers} />

      <section>
        <h2>What the bookings can’t tell us</h2>
        <NotesForm
          key={`${ledger} ${quarter.id}`}
          ledger={ledger}
          quarter={quarter}
          notes={notes}
        />
      </section>

      <section>
        <h2>Your update for Friends of Freyja</h2>
        <p>
          Written from the numbers above. It leaves out guests’ names and
          amounts of money, so it’s safe to share.
        </p>
        {missing.length > 0 && (
          <div>
            <h3>Before you send it</h3>
            <ul className="numbers-missing">
              {missing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        <CopyText
          text={
            ledger === "test"
              ? `PRACTICE ONLY, NOT REAL NUMBERS\n\n${letter}` : letter
          }
        />
      </section>
    </>
  );
}

const percentText = (percent: number | null) =>
  percent === null ? "Not open" : `${percent}%`;

function HowFull({
  item: { home, full, months },
  before,
}: {
  item: HomeNumbers;
  before?: HomeNumbers;
}) {
  const last = before ? percentFull(before.full) : null;
  return (
    <div>
      <h3>{home.name}</h3>
      <p className="number">{percentText(percentFull(full))}</p>
      <p>
        {full.booked} of {full.open} bed nights
        {last !== null && `. Last quarter: ${last}%`}
      </p>
      <dl className="meters">
        {months.map((month) => {
          const percent = percentFull(month);
          return (
            <div key={month.label}>
              <dt>{month.label}</dt>
              <dd>
                <span className="meter" aria-hidden="true">
                  <span style={{ width: `${percent ?? 0}%` }} />
                </span>
                {percentText(percent)}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function WhoCame({
  numbers: { women, stays, averageNights, cameBack },
  notes: { sent_by_friends },
}: {
  numbers: Numbers;
  notes: QuarterNotes;
}) {
  return (
    <section>
      <h2>Who’s coming back</h2>
      <dl className="tiles">
        <Tile label="Guests who’d stayed before" value={cameBack} />
        <Tile label="Women sent by a friend" value={sent_by_friends ?? "Not added"} />
        <Tile label="Women arriving" value={women} />
        <Tile
          label="Average stay"
          value={stays ? `${Number(averageNights.toFixed(1))} nights` : "None yet"}
        />
      </dl>
      <p className="field-hint">
        We know a guest by the email address or phone number on her booking, so a
        friend who comes with her isn’t recognised if she returns by herself.
      </p>
    </section>
  );
}

function Tile({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="number">{value}</dd>
    </div>
  );
}

const rupees = (paise: number | null) =>
  paise === null ? "Not added" : money(Math.round(paise / 100) * 100);

function PayingItsWay({ numbers: { homes } }: { numbers: Numbers }) {
  return (
    <section>
      <h2>Does each home pay its own way?</h2>
      <div className="numbers-homes">
        {homes.map((item) => {
          const left = leftOver(item);
          return (
            <div key={item.home.slug}>
              <h3>{item.home.name}</h3>
              <dl className="sums">
                <div>
                  <dt>Income from stays, before GST</dt>
                  <dd>{rupees(item.income)}</dd>
                </div>
                <div>
                  <dt>Its own costs</dt>
                  <dd>{rupees(item.ownCost)}</dd>
                </div>
                <div>
                  <dt>Its share of the team and other joint costs</dt>
                  <dd>{rupees(item.sharedCost)}</dd>
                </div>
                <div className="sums-total">
                  <dt>
                    {left === null
                      ? "Add the costs below to see"
                      : left >= 0
                        ? "Yes, with this left over"
                        : "Not yet. Short by"}
                  </dt>
                  <dd>{left !== null && rupees(Math.abs(left))}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
      <p className="field-hint">
        A stay that runs into the next quarter is split between the two. Refunds
        are taken off. Joint costs are shared by how many bed nights each home
        had open, so a home that has just opened carries less.
      </p>
    </section>
  );
}

function NotesForm({
  ledger,
  quarter,
  notes,
}: {
  ledger: Ledger;
  quarter: Quarter;
  notes: QuarterNotes;
}) {
  return (
    <ManageForm action={saveQuarter} label="Save">
      <input type="hidden" name="ledger" value={ledger} />
      <input type="hidden" name="quarter" value={quarter.id} />
      <p className="field-hint">
        Costs are for the whole quarter, all three months together, in rupees.
        Only you see them.
      </p>
      {homes
        .filter(({ opening }) => opening.earliestArrival < quarter.end)
        .map(({ slug, name }) => (
          <Amount
            key={slug}
            name={`cost-${slug}`}
            label={`${name}’s own costs: rent, power, repairs`}
            value={notes.costs[slug]}
          />
        ))}
      <Amount
        name="shared_cost"
        label="Joint costs: the team, food, laundry, payment fees"
        value={notes.shared_cost}
      />
      <Amount
        name="sent_by_friends"
        label="How many women came because a friend sent them?"
        value={notes.sent_by_friends}
      />
      <Words name="loved" label="What guests loved" value={notes.loved} />
      <Words name="missed" label="What we got wrong" value={notes.missed} />
      <Words name="next" label="What’s next (optional)" value={notes.next} />
    </ManageForm>
  );
}

function Amount({
  name,
  label,
  value,
}: {
  name: string;
  label: string;
  value?: number | null;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type="number"
        min={0}
        max={name === "sent_by_friends" ? 1000 : 20_000_000}
        defaultValue={value ?? undefined}
      />
    </div>
  );
}

function Words({
  name,
  label,
  value,
}: {
  name: string;
  label: string;
  value: string;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <textarea
        id={name}
        name={name}
        rows={4}
        maxLength={2000}
        defaultValue={value}
      />
    </div>
  );
}
