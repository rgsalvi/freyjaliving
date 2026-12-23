"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { lookForPayment } from "@/app/book/actions";

const waits = [0, 3, 6, 12, 24];

/** Looks a few times for a payment that hasn't reached us, then stops. */
export function PaymentCheck({ token }: { token: string }) {
  const router = useRouter();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let isOver = false;
    const look = async (attempt: number) => {
      const isPaid = await lookForPayment(token).catch(() => false);
      if (isOver) return;
      if (isPaid) router.refresh();
      else if (attempt + 1 < waits.length) {
        timer = setTimeout(() => look(attempt + 1), waits[attempt + 1] * 1000);
      }
    };
    timer = setTimeout(() => look(0), 0);
    return () => {
      isOver = true;
      clearTimeout(timer);
    };
  }, [token, router]);
  return null;
}
