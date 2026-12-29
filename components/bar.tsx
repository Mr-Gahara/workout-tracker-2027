"use client";

import { useT } from "@/components/lang";
import { percent, type Tally } from "@/lib/stats";

export function Bar({ label, note, tally }: { label: string; note?: string; tally: Tally }) {
  const t = useT();
  const value = percent(tally);
  return (
    <li>
      <div className="bar-head">
        <span><b>{label}</b> {note && <span className="small muted">{note}</span>}</span>
        <span>{value === null ? <span className="muted">{t("Belum ada")}</span> : `${value}%`}</span>
      </div>
      <div className="track"><span style={{ width: `${value ?? 0}%` }} /></div>
    </li>
  );
}
