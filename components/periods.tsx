"use client";

import { useState } from "react";
import { Bar } from "@/components/bar";
import { dateRange, dayName, formatDate } from "@/lib/plan";
import { dayStatus, percent, type Checks, type Period } from "@/lib/stats";

const PAGE = 8;
type View = "mingguan" | "bulanan";
type Props = { weekly: Period[]; monthly: Period[]; checks: Checks; today: string };

export function Periods({ weekly, monthly, checks, today }: Props) {
  const [view, setView] = useState<View>("mingguan");
  const periods = view === "mingguan" ? weekly : monthly;
  const [picked, setPicked] = useState(periods.length - 1);
  // Halaman grafik dihitung dari belakang supaya yang terbaru selalu penuh.
  const [page, setPage] = useState(0);

  const end = periods.length - page * PAGE;
  const start = Math.max(0, end - PAGE);
  const current = periods[picked];
  const previous = periods[picked - 1];
  const value = percent(current.overall);
  const before = previous && percent(previous.overall);
  const change = value !== null && before != null ? value - before : null;
  const unit = view === "mingguan" ? "minggu" : "bulan";

  function show(next: View) {
    setView(next);
    setPage(0);
    setPicked((next === "mingguan" ? weekly : monthly).length - 1);
  }

  return (
    <>
      <div className="segments" role="group" aria-label="Pilih rentang">
        {(["mingguan", "bulanan"] as const).map((option) => (
          <button key={option} type="button" aria-pressed={view === option} onClick={() => show(option)}>
            {option === "mingguan" ? "Mingguan" : "Bulanan"}
          </button>
        ))}
      </div>
      <p className="muted">Persen centangan yang selesai tiap {unit}. Ketuk batang untuk melihat rinciannya.</p>

      <div className="columns">
        <div className="columns-axis" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
        <div className="columns-plot">
          {periods.slice(start, end).map((item, i) => {
            const height = percent(item.overall);
            const index = start + i;
            return (
              <button
                key={item.key}
                type="button"
                className="column"
                aria-pressed={index === picked}
                aria-label={`${item.title}: ${height === null ? "belum ada data" : `${height}%`}`}
                onClick={() => setPicked(index)}
              >
                <span className="column-space">
                  {index === picked && <b>{height === null ? "–" : `${height}%`}</b>}
                  <span className="column-bar" style={{ height: `${height ?? 0}%` }} />
                </span>
                <span className="column-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      {periods.length > PAGE && (
        <div className="pair">
          <button type="button" className="button plain" disabled={start === 0} onClick={() => setPage(page + 1)}>Lebih lama</button>
          <button type="button" className="button plain" disabled={page === 0} onClick={() => setPage(page - 1)}>Lebih baru</button>
        </div>
      )}

      <div className="card section" aria-live="polite">
        <div>
          <h3>{current.title}</h3>
          <p>
            {value === null ? "Belum ada data." : `${value}% selesai`}
            {change !== null && (
              <span className="muted">
                {change === 0 ? `, sama dengan ${unit} sebelumnya` : `, ${change > 0 ? "naik" : "turun"} ${Math.abs(change)} poin dari ${unit} sebelumnya`}
              </span>
            )}
          </p>
          <p className="small muted">
            {current.days.lengkap} hari lengkap, {current.days.sebagian} sebagian, {current.days.bolong} bolong
          </p>
        </div>
        {view === "mingguan" && (
          <ul className="strip">
            {dateRange(current.from, current.to).map((date) => {
              const status = dayStatus(checks, date, today);
              return (
                <li key={date}>
                  <span className="small muted">{dayName(date).slice(0, 3)}</span>
                  <span className={`day ${status}`} aria-label={`${formatDate(date)}, ${status}`}>{Number(date.slice(8))}</span>
                </li>
              );
            })}
          </ul>
        )}
        <ul className="bars">
          {current.parts.map(({ label, tally }) => (
            <Bar key={label} label={label} note={tally.total ? `${tally.done} dari ${tally.total}` : undefined} tally={tally} />
          ))}
        </ul>
      </div>
    </>
  );
}
