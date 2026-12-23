"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

export function MobileCta() {
  const pathname = usePathname();
  if (pathname === "/book" || pathname === "/contact") return null;
  return (
    <aside className="mobile-cta" aria-label="Your stay">
      <Link href="/book" className="button">
        {site.cta}
      </Link>
    </aside>
  );
}
