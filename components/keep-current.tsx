"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Memuat ulang data saat hari berganti dan saat halaman dibuka lagi, di tab mana pun. */
export function KeepCurrent({ lockAt, serverNow }: { lockAt: number; serverNow: number }) {
  const router = useRouter();
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    const dayEnd = setTimeout(() => router.refresh(), Math.max(0, lockAt - serverNow) + 1_000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(dayEnd);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [lockAt, serverNow, router]);
  return null;
}
