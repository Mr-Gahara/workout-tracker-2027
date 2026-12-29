"use client";

import { useT } from "@/components/lang";
import { decimal } from "@/lib/i18n";
import { TESTS, type Review } from "@/lib/review";

const VERDICT = {
  naik: "Naik dari siklus {cycle}. Latihanmu berhasil.",
  sama: "Belum naik dari siklus {cycle}. Ada yang perlu dibenahi.",
  turun: "Turun dari siklus {cycle}. Ada yang perlu dibenahi.",
};

export function TestResult({ cycle, review }: { cycle: number; review: Review | null }) {
  const t = useT();
  return (
    <div className="card section" id="hasil">
      <h3>{t("Hasil tes siklus {cycle}", { cycle })}</h3>
      {!review && <p>{t("Ini hasil pertamamu. Angkanya jadi patokan untuk tes siklus berikutnya.")}</p>}
      {review && (
        <>
          <p className={`verdict ${review.verdict}`}>{t(VERDICT[review.verdict], { cycle: review.previous })}</p>
          <table>
            <thead>
              <tr>
                <th>{t("Gerakan")}</th>
                <th>{t("Siklus {number}", { number: review.previous })}</th>
                <th>{t("Siklus {number}", { number: cycle })}</th>
                <th>{t("Berubah")}</th>
              </tr>
            </thead>
            <tbody>
              {TESTS.map(({ name, label, unit }, i) => {
                const { before, after, change } = review.rows[i];
                return (
                  <tr key={name}>
                    <td>{t(label)} <span className="small muted">({t(unit)})</span></td>
                    <td>{before ?? "–"}</td>
                    <td>{after ?? "–"}</td>
                    <td className={change ? (change > 0 ? "up" : "down") : undefined}>
                      {change === null ? "–" : change === 0 ? t("tetap") : `${change > 0 ? "+" : "−"}${Math.abs(change)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="muted">
            {t("Di antara dua tes ini, latihan selesai {done} dari {total} dan target makan tercapai {met} dari {days} hari.", {
              done: review.training.done, total: review.training.total, met: review.intake.done, days: review.intake.total,
            })}
          </p>
          <h4>{t(review.verdict === "naik" ? "Saran" : "Kemungkinan penyebab dan saran")}</h4>
          <ul className="steps">
            {review.tips.map(({ text, values }) => (
              <li key={text}>{t(text, Object.fromEntries(Object.entries(values).map(([key, value]) => [key, decimal(value, t)])))}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
