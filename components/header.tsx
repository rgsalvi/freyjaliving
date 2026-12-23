import Image from "next/image";
import Link from "next/link";
import { enquiryPath, nav, site } from "@/content/site";
import wordmark from "@/public/brand/wordmark.png";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap site-header-row">
        <Link href="/" className="site-logo" aria-label="Freyja Living, home">
          <Image src={wordmark} alt="" unoptimized loading="eager" />
        </Link>
        <nav className="desktop-nav" aria-label="Main">
          {nav.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="desktop-actions">
          <NavLink href="/contact">Talk to us</NavLink>
          <Link href={enquiryPath} className="button button-small">
            {site.cta}
          </Link>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
