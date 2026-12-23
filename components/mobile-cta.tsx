"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { enquiryPath, site } from "@/content/site";

export function MobileCta() {
  const pathname = usePathname();
  if (/^\/(book|booking|enquire|coming-to-freyja|contact|manage)(\/|$)/.test(pathname)) return null;
  return (
    <aside className="mobile-cta" aria-label="Your stay">
      <Link href={enquiryPath} className="button">
        {site.cta}
      </Link>
    </aside>
  );
}
