"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/lang";
import type { Translate } from "@/lib/i18n";

function describe(ms: number, t: Translate) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? t("{h} jam {m} menit", { h: hours, m: minutes % 60 }) : t("{n} menit", { n: minutes });
}

/** Memakai jam server, jadi jam perangkat yang salah tidak berpengaruh. */
export function Countdown({ lockAt, serverNow }: { lockAt: number; serverNow: number }) {
  const t = useT();
  const [left, setLeft] = useState(lockAt - serverNow);

  useEffect(() => {
    const offset = serverNow - Date.now();
    const update = () => setLeft(lockAt - (Date.now() + offset));
    const timer = setInterval(update, 15_000);
    return () => clearInterval(timer);
  }, [lockAt, serverNow]);

  return <p className={left < 2 * 3_600_000 ? "error" : "muted"}>{t("Terkunci {time} lagi", { time: describe(left, t) })}</p>;
}
