import type { Ledger } from "./db";

/** A page for the team, showing real bookings unless it says otherwise. */
export function manageUrl(
  ledger: Ledger,
  { path = "/manage", ...values }: { path?: string; [name: string]: string | undefined } = {},
) {
  const search = new URLSearchParams();
  if (ledger === "test") search.set("show", "test");
  for (const [name, value] of Object.entries(values)) {
    if (value) search.set(name, value);
  }
  return search.size ? `${path}?${search}` : path;
}
