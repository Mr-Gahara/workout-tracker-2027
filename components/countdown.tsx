"use client";

import { useEffect, useState } from "react";

function describe(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} jam ${minutes % 60} menit` : `${minutes} menit`;
}

/** Memakai jam server, jadi jam perangkat yang salah tidak berpengaruh. */
export function Countdown({ lockAt, serverNow }: { lockAt: number; serverNow: number }) {
  const [left, setLeft] = useState(lockAt - serverNow);

  useEffect(() => {
    const offset = serverNow - Date.now();
    const update = () => setLeft(lockAt - (Date.now() + offset));
    const timer = setInterval(update, 15_000);
    return () => clearInterval(timer);
  }, [lockAt, serverNow]);

  return <p className={left < 2 * 3_600_000 ? "error" : "muted"}>Terkunci {describe(left)} lagi</p>;
}
