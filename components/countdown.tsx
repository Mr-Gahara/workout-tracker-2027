"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function describe(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} jam ${minutes % 60} menit` : `${minutes} menit`;
}

/** Memakai jam server, jadi jam perangkat yang salah tidak berpengaruh. */
export function Countdown({ lockAt, serverNow }: { lockAt: number; serverNow: number }) {
  const router = useRouter();
  const [left, setLeft] = useState(lockAt - serverNow);

  useEffect(() => {
    const offset = serverNow - Date.now();
    const update = () => setLeft(lockAt - (Date.now() + offset));
    const timer = setInterval(update, 15_000);
    // Setelat apa pun halaman dibuka lagi, isinya harus hari yang benar.
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    const dayEnd = setTimeout(() => router.refresh(), Math.max(0, lockAt - serverNow) + 1_000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      clearTimeout(dayEnd);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [lockAt, serverNow, router]);

  return <p className={left < 2 * 3_600_000 ? "error" : "muted"}>Terkunci {describe(left)} lagi</p>;
}
