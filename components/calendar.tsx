"use client";

import { useState } from "react";
import {
  END, ITEM_LABEL, MONTH_NAMES, START, addDays, dateRange, dayName, formatDate, planFor, weekday,
} from "@/lib/plan";
import { targetFor, type Intake } from "@/lib/input";
import { dayStatus, type Checks, type DayStatus } from "@/lib/stats";

const STATUS_LABEL: Record<DayStatus, string> = {
  lengkap: "Lengkap",
  sebagian: "Sebagian",
  bolong: "Bolong",
  "hari-ini": "Hari ini",
  nanti: "Belum tiba",
};

const MONTHS = Object.entries(Object.groupBy(dateRange(START, END), (date) => date.slice(0, 7)));

type Props = { checks: Checks; notes: Record<string, string>; intake: Intake | null; today: string };

export function Calendar({ checks, notes, intake, today }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <>
      <ul className="legend">
        {(["lengkap", "sebagian", "bolong", "hari-ini"] as const).map((status) => (
          <li key={status}>
            <span className={`day ${status}`} aria-hidden="true">{status === "bolong" ? "1" : ""}</span>
            {STATUS_LABEL[status]}
          </li>
        ))}
      </ul>
      <div className="months">
        {MONTHS.map(([month, dates = []]) => (
          <section key={month}>
            <h3>{MONTH_NAMES[Number(month.slice(5)) - 1]} {month.slice(0, 4)}</h3>
            <div className="grid">
              {dates.map((date, i) => {
                const status = dayStatus(checks, date, today);
                return (
                  <button
                    key={date}
                    type="button"
                    className={`day ${status}`}
                    style={i === 0 ? { gridColumnStart: weekday(date) + 1 } : undefined}
                    aria-label={`${dayName(date)} ${formatDate(date)}, ${STATUS_LABEL[status]}`}
                    aria-pressed={date === selected}
                    onClick={() => setSelected(date === selected ? null : date)}
                  >
                    {Number(date.slice(8))}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {selected && (
        <Detail
          date={selected}
          status={dayStatus(checks, selected, today)}
          checked={checks[selected] ?? []}
          note={notes[selected]}
          intake={intake}
          onMove={setSelected}
        />
      )}
    </>
  );
}

type DetailProps = {
  date: string;
  status: DayStatus;
  checked: string[];
  note?: string;
  intake: Intake | null;
  onMove: (date: string | null) => void;
};

function Detail({ date, status, checked, note, intake, onMove }: DetailProps) {
  const plan = planFor(date)!;
  const target = intake && targetFor(intake, plan);
  return (
    <div className="detail" aria-live="polite">
      <div className="detail-head">
        <div>
          <strong>{dayName(date)}, {formatDate(date)}</strong>
          <p className="small muted">{STATUS_LABEL[status]}{plan.rest && ", rest day"}</p>
        </div>
        <button className="button plain compact" onClick={() => onMove(null)}>Tutup</button>
      </div>
      <ul>
        {plan.items.map((item) => (
          <li key={item}>
            {status !== "nanti" && (checked.includes(item) ? "✓ " : "– ")}
            {ITEM_LABEL[item]}
            {status !== "nanti" && <span className="muted">{checked.includes(item) ? " sudah" : " belum"}</span>}
          </li>
        ))}
      </ul>
      {target && (
        <p className="small muted">
          Target {target[0]} kkal, protein {target[1]} g, karbo {target[2]} g, lemak {target[3]} g
        </p>
      )}
      {note && <p className="note">{note}</p>}
      <div className="actions">
        <button className="button plain compact" disabled={date === START} onClick={() => onMove(addDays(date, -1))}>Sebelumnya</button>
        <button className="button plain compact" disabled={date === END} onClick={() => onMove(addDays(date, 1))}>Berikutnya</button>
      </div>
    </div>
  );
}
