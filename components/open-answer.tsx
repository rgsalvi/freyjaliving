"use client";

import { useEffect } from "react";

/** Opens the answer that a link such as /faq#getting-around points to. A link to a group opens its first answer. */
export function OpenAnswer() {
  useEffect(() => {
    function open(hash: string) {
      const target = hash && document.getElementById(hash.slice(1));
      if (!target) return;
      const answer = target.matches("details")
        ? target
        : target.querySelector(".faq details");
      answer?.setAttribute("open", "");
    }

    const openFromAddress = () => open(window.location.hash);

    // Next.js changes the address without a hashchange event when a link points
    // to the page it is on, so those links are watched for here.
    function openFromLink(event: MouseEvent) {
      const link =
        event.target instanceof Element && event.target.closest("a[href]");
      if (
        link instanceof HTMLAnchorElement &&
        link.pathname === window.location.pathname
      ) {
        open(link.hash);
      }
    }

    openFromAddress();
    window.addEventListener("hashchange", openFromAddress);
    document.addEventListener("click", openFromLink);
    return () => {
      window.removeEventListener("hashchange", openFromAddress);
      document.removeEventListener("click", openFromLink);
    };
  }, []);

  return null;
}
