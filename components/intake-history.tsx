"use client";

import { useState } from "react";
import { useT } from "@/components/lang";
import { decimal, round2 } from "@/lib/i18n";
import { NUTRIENTS } from "@/lib/input";
import { isRecorded, percentOf, type IntakeDay } from "@/lib/intake";
import { formatShort, fullDate } from "@/lib/plan";

const PAGE = 7;
/** Batang paling tinggi 150% dari target. */
const TOP = 150;

/** Grafik harian satu jenis gizi dibanding target hari itu. */
export function IntakeHistory({ days, today }: { days: IntakeDay[]; today: string }) {
  const t = useT();
  const [nutrient, setNutrient] = useState(0);
  const [picked, setPicked] = useState(days.length - 1);
  const [page, setPage] = useState(0);

  const end = days.length - page * PAGE;
  const start = Math.max(0, end - PAGE);
  const day = days[picked];
  const unit = t(NUTRIENTS[nutrient].unit);
  const value = day.total[nutrient];
  const before = days.slice(0, picked).findLast(({ total }) => total[nutrient] !== null);
  // Hari yang belum selesai pasti lebih sedikit, jadi belum dibandingkan.
  const change = value !== null && before && day.date !== today ? round2(value - before.total[nutrient]!) : null;
  const amount = (number: number) => `${decimal(number, t)} ${unit}`;

  return (
    <>
      <div className="segments three" role="group" aria-label={t("Pilih yang dibandingkan")}>
        {NUTRIENTS.map(({ name, label }, i) => (
          <button key={name} type="button" aria-pressed={i === nutrient} onClick={() => setNutrient(i)}>{t(label)}</button>
        ))}
      </div>
      <p className="muted">{t("Persen dari target tiap hari. Garis tebal adalah target. Ketuk batang untuk rinciannya.")}</p>

      <div className="columns goal">
        <div className="columns-axis" aria-hidden="true"><span>150%</span><span>100%</span><span>50%</span><span>0%</span></div>
        <div className="columns-plot">
          {days.slice(start, end).map((item, i) => {
            const percent = percentOf(item, nutrient);
            const index = start + i;
            return (
              <button
                key={item.date}
                type="button"
                className="column"
                aria-pressed={index === picked}
                aria-label={`${fullDate(item.date, t)}: ${percent === null ? t("tidak dicatat") : `${percent}%`}`}
                onClick={() => setPicked(index)}
              >
                <span className="column-space">
                  {(index === picked || percent === null) && <b>{percent === null ? "–" : `${percent}%`}</b>}
                  <span className="column-bar" style={{ height: `${(Math.min(percent ?? 0, TOP) / TOP) * 100}%` }} />
                </span>
                <span className="column-label">{formatShort(item.date, t)}</span>
              </button>
            );
          })}
        </div>
      </div>
      {days.length > PAGE && (
        <div className="pair">
          <button type="button" className="button plain" disabled={start === 0} onClick={() => setPage(page + 1)}>{t("Lebih lama")}</button>
          <button type="button" className="button plain" disabled={page === 0} onClick={() => setPage(page - 1)}>{t("Lebih baru")}</button>
        </div>
      )}

      <div className="card" aria-live="polite">
        <h3>{fullDate(day.date, t)}{day.date === today && ` (${t("sejauh ini")})`}</h3>
        <p>
          {value === null
            ? t(day.date === today ? "{label} belum dicatat." : "{label} tidak dicatat.", { label: t(NUTRIENTS[nutrient].label) })
            : t("{amount} dari target {target}.", { amount: amount(value), target: amount(day.target[nutrient]) })}
          {change !== null && before && ` ${change === 0
            ? t("Sama dengan {date}.", { date: formatShort(before.date, t) })
            : t(change > 0 ? "Naik {amount} dari {date}." : "Turun {amount} dari {date}.", { amount: amount(Math.abs(change)), date: formatShort(before.date, t) })}`}
        </p>
        <p className="small muted">
          {day.met
            ? isRecorded(day) ? t("Target intake tercapai.") : t("Target intake tercentang, tanpa rincian makanan.")
            : day.date === today ? t("Harinya masih berjalan.") : t("Target intake tidak tercapai.")}
        </p>
      </div>

      <details>
        <summary>{t("Lihat semua angka")}</summary>
        <div className="scroll">
          <table>
            <thead><tr><th>{t("Tanggal")}</th>{NUTRIENTS.map(({ name, label, unit }) => <th key={name}>{t(label)} ({t(unit)})</th>)}</tr></thead>
            <tbody>
              {days.toReversed().map(({ date, total }) => (
                <tr key={date}>
                  <td>{formatShort(date, t)}</td>
                  {total.map((number, i) => <td key={NUTRIENTS[i].name}>{number === null ? "–" : decimal(number, t)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
