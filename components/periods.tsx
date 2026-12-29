"use client";

import { useState } from "react";
import { Bar } from "@/components/bar";
import { useT } from "@/components/lang";
import { dateRange, dayName, formatDate } from "@/lib/plan";
import { dayStatus, percent, type Checks, type Period } from "@/lib/stats";

const PAGE = 8;
type View = "mingguan" | "bulanan";
type Props = { weekly: Period[]; monthly: Period[]; checks: Checks; today: string };

export function Periods({ weekly, monthly, checks, today }: Props) {
  const t = useT();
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
  const weeklyView = view === "mingguan";

  function show(next: View) {
    setView(next);
    setPage(0);
    setPicked((next === "mingguan" ? weekly : monthly).length - 1);
  }

  return (
    <>
      <div className="segments" role="group" aria-label={t("Pilih rentang")}>
        {(["mingguan", "bulanan"] as const).map((option) => (
          <button key={option} type="button" aria-pressed={view === option} onClick={() => show(option)}>
            {t(option === "mingguan" ? "Mingguan" : "Bulanan")}
          </button>
        ))}
      </div>
      <p className="muted">{t(weeklyView ? "Persen centangan yang selesai tiap minggu. Ketuk batang untuk melihat rinciannya." : "Persen centangan yang selesai tiap bulan. Ketuk batang untuk melihat rinciannya.")}</p>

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
                aria-label={`${item.title}: ${height === null ? t("belum ada data") : `${height}%`}`}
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
          <button type="button" className="button plain" disabled={start === 0} onClick={() => setPage(page + 1)}>{t("Lebih lama")}</button>
          <button type="button" className="button plain" disabled={page === 0} onClick={() => setPage(page - 1)}>{t("Lebih baru")}</button>
        </div>
      )}

      <div className="card section" aria-live="polite">
        <div>
          <h3>{current.title}</h3>
          <p>
            {value === null ? t("Belum ada data.") : t("{value}% selesai", { value })}
            {change !== null && (
              <span className="muted">
                {t(
                  change === 0
                    ? weeklyView ? ", sama dengan minggu sebelumnya" : ", sama dengan bulan sebelumnya"
                    : change > 0
                      ? weeklyView ? ", naik {points} poin dari minggu sebelumnya" : ", naik {points} poin dari bulan sebelumnya"
                      : weeklyView ? ", turun {points} poin dari minggu sebelumnya" : ", turun {points} poin dari bulan sebelumnya",
                  { points: Math.abs(change) },
                )}
              </span>
            )}
          </p>
          <p className="small muted">
            {t("{done} hari lengkap, {part} sebagian, {missed} bolong", { done: current.days.lengkap, part: current.days.sebagian, missed: current.days.bolong })}
          </p>
        </div>
        {weeklyView && (
          <ul className="strip">
            {dateRange(current.from, current.to).map((date) => {
              const status = dayStatus(checks, date, today);
              return (
                <li key={date}>
                  <span className="small muted">{t(dayName(date)).slice(0, 3)}</span>
                  <span className={`day ${status}`} aria-label={`${formatDate(date, t)}, ${t(status)}`}>{Number(date.slice(8))}</span>
                </li>
              );
            })}
          </ul>
        )}
        <ul className="bars">
          {current.parts.map(({ label, tally }) => (
            <Bar key={label} label={t(label)} note={tally.total ? t("{done} dari {total}", { done: tally.done, total: tally.total }) : undefined} tally={tally} />
          ))}
        </ul>
      </div>
    </>
  );
}
