import { percent, type Tally } from "@/lib/stats";

export function Bar({ label, note, tally }: { label: string; note?: string; tally: Tally }) {
  const value = percent(tally);
  return (
    <li>
      <div className="bar-head">
        <span><b>{label}</b> {note && <span className="small muted">{note}</span>}</span>
        <span>{value === null ? <span className="muted">Belum ada</span> : `${value}%`}</span>
      </div>
      <div className="track"><span style={{ width: `${value ?? 0}%` }} /></div>
    </li>
  );
}
