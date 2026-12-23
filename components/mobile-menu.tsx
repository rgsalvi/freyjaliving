"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { enquiryPath, nav, site } from "@/content/site";
import symbol from "@/public/brand/symbol.png";
import { NavLink } from "./nav-link";

export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <div className="mobile-menu">
      <button
        type="button"
        className="menu-button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Menu
      </button>
      <dialog ref={dialog} className="menu-dialog" aria-label="Menu">
        <div className="menu-top">
          <Image src={symbol} alt="" unoptimized />
          <button type="button" className="menu-button" onClick={close}>
            Close
          </button>
        </div>
        <nav aria-label="Main">
          <NavLink href="/" onClick={close}>
            Home
          </NavLink>
          {nav.map((item) => (
            <NavLink key={item.href} href={item.href} onClick={close}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="menu-actions">
          <Link href={enquiryPath} className="button" onClick={close}>
            {site.cta}
          </Link>
          <Link href="/contact" className="text-link" onClick={close}>
            Talk to us
          </Link>
        </div>
      </dialog>
    </div>
  );
}
