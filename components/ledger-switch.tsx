import Link from "next/link";
import { visitorLedger, type Ledger } from "@/lib/db";
import { manageUrl } from "@/lib/manage-url";

const labels: Record<Ledger, string> = { real: "Real", test: "Test" };

/** Moves between real and test bookings, for as long as visitors make tests. */
export function LedgerSwitch({
  ledger,
  path,
  quarter,
}: {
  ledger: Ledger;
  path?: string;
  quarter?: string;
}) {
  if (visitorLedger() === "real") return null;
  return (
    <nav className="ledger-switch" aria-label="Real or test bookings">
      {(["real", "test"] as const).map((item) => (
        <Link
          key={item}
          href={manageUrl(item, { path, quarter })}
          aria-current={item === ledger ? "page" : undefined}
        >
          {labels[item]}
        </Link>
      ))}
    </nav>
  );
}
