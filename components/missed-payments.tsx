"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { findMissedPayments } from "@/app/manage/actions";

/** Picks up payments that Razorpay didn't manage to tell us about. */
export function MissedPayments() {
  const router = useRouter();
  useEffect(() => {
    findMissedPayments().then(
      (found) => found && router.refresh(),
      () => {},
    );
  }, [router]);
  return null;
}
