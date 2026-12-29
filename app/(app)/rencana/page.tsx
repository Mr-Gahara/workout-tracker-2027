import Link from "next/link";
import { Bar } from "@/components/bar";
import { ExerciseRow, FigureLegend } from "@/components/exercise-guide";
import { Rich } from "@/components/lang";
import { Tabs } from "@/components/tabs";
import type { Translate } from "@/lib/i18n";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks } from "@/lib/db";
import {
  END, ITEM_LABEL, PHASES, PLAN_START, addDays, dateRange, dayName, daysBetween, formatDate, formatShort,
  isMuscle, isWeighDay, mondayOf, planFor, todayWib,
} from "@/lib/plan";
import { getT } from "@/lib/preferences";
import { dayStatus, tally, type DayStatus } from "@/lib/stats";
import { openTestFirst } from "@/lib/test-week";
import { workoutFor } from "@/lib/workout";

const STATUS: Record<DayStatus, string> = {
  lengkap: "✓ Lengkap",
  sebagian: "Sebagian",
  bolong: "✕ Bolong",
  "hari-ini": "Hari ini",
  nanti: "",
};

function daySummary(date: string, t: Translate) {
  const plan = planFor(date)!;
  if (plan.rest) return t("Rest");
  return [...plan.items.filter(isMuscle), ...plan.items.filter((item) => item === "kardio")]
    .map((item, i) => (i === 0 ? t(ITEM_LABEL[item]) : t(ITEM_LABEL[item]).toLowerCase()))
    .join(", ");
}

/** Isi satu hari: semua gerakan dengan set dan jumlah persis untuk tanggal itu. */
function DayMoves({ date, t }: { date: string; t: Translate }) {
  const workout = workoutFor(planFor(date)!);
  if (!workout) {
    return (
      <p>
        {t("Tidak ada latihan. Cukup penuhi target makan.")}
        {isWeighDay(date) && ` ${t("Pagi harinya timbang badan.")}`}
      </p>
    );
  }
  const { exercises, cardio } = workout;
  return (
    <div>
      {exercises.map(({ name, unit, sets, reps, rest }, i) => (
        <ExerciseRow
          key={name}
          name={name}
          title={`${i + 1}. ${t(name)}`}
          detail={`${sets} set${t.lang === "en" ? "s" : ""} × ${reps} ${t(unit)}, ${t("Istirahat {rest} detik tiap set", { rest }).toLowerCase()}`}
        />
      ))}
      {cardio && (
        <ExerciseRow name={cardio.name} title={`${t("Kardio")}: ${t(cardio.name).toLowerCase()}`} detail={t("{n} menit, santai", { n: cardio.minutes })} />
      )}
    </div>
  );
}

export default async function PlanPage() {
  await requireLogin();
  await openTestFirst();
  const t = await getT();
  const today = todayWib(now());
  const checks = await getChecks();

  const before = today < PLAN_START;
  const after = today > END;
  const shown = before ? PLAN_START : after ? END : today;
  const monday = mondayOf(shown);
  const { cycle, week } = planFor(shown)!;
  const phase = PHASES.find(({ end }) => shown <= end)!;
  const totalDays = daysBetween(PLAN_START, END) + 1;

  return (
    <>
        <header className="section">
          <h1>{t("Rencana")}</h1>
          {before && <p>{t("Fase pertama, Fondasi, mulai Senin, {date}.", { date: formatDate(PLAN_START, t) })}</p>}
          {after && <p>{t("Keempat fase sudah selesai.")}</p>}
          {!before && !after && (
            <p>
              <Rich
                text={t("Kamu di **fase {phase} dari {phases}: {name}**, siklus {cycle} minggu {week}. Hari ke-{day} dari {days}.", {
                  phase: phase.number, phases: PHASES.length, name: t(phase.name), cycle: cycle!, week: week!,
                  day: daysBetween(PLAN_START, today) + 1, days: totalDays,
                })}
              />
            </p>
          )}
        </header>

      <Tabs tabs={[
        { id: "minggu", label: before ? "Minggu pertama" : after ? "Minggu terakhir" : "Minggu ini", content: (
        <section className="section">
          <h2>{t(before ? "Minggu pertama" : after ? "Minggu terakhir" : "Minggu ini")}</h2>
          <p className="muted">{t("Ketuk hari untuk melihat gerakannya, lalu ketuk gerakan untuk melihat gambar caranya.")}</p>
          <FigureLegend />
          <ul className="week">
            {dateRange(monday, addDays(monday, 6)).map((date) => (
              <li key={date} aria-current={date === today ? "date" : undefined}>
                <details open={date === today}>
                  <summary>
                    <span>{t(dayName(date))}: {daySummary(date, t)}</span>
                    <span className="muted">{t(STATUS[dayStatus(checks, date, today)])}</span>
                  </summary>
                  <DayMoves date={date} t={t} />
                </details>
              </li>
            ))}
          </ul>
        </section>
        ) },
        { id: "fase", label: "Empat fase", content: (
        <section className="section">
          <h2>{t("Empat fase")}</h2>
          <p className="muted">{t("Ketuk fase untuk melihat gerakan, target, dan jadwalnya. Persentase dihitung dari centangan yang selesai.")}</p>
          <div className="phases">
          {PHASES.map((item) => {
            const current = today >= item.start && today <= item.end;
            const status = current ? t("Sedang berjalan") : today > item.end ? t("Selesai") : t("Mulai {date}", { date: formatShort(item.start, t) });
            return (
              <Link key={item.name} href={`/rencana/${item.slug}`} className="phase" aria-current={current ? "step" : undefined}>
                <div>
                  <div className="bar-head">
                    <h3>{item.number}. {t(item.name)}</h3>
                    <span className="small muted">{status}</span>
                  </div>
                  <p className="small muted">{formatDate(item.start, t)} – {formatDate(item.end, t)}</p>
                </div>
                <p>{t(item.focus)}</p>
                {today >= item.start && (
                  <ul className="bars">
                    <Bar label={t("Seluruh fase")} tally={tally(checks, item.start, item.end, today)} />
                    {item.cycles.filter(({ start }) => start <= today).map(({ number, start, end }) => (
                      <Bar
                        key={number}
                        label={t("Siklus {number}", { number })}
                        note={`${formatShort(start, t)} – ${formatShort(end, t)}${number === cycle && current ? t(", sekarang") : ""}`}
                        tally={tally(checks, start, end, today)}
                      />
                    ))}
                  </ul>
                )}
                {item.cycles.some(({ start }) => start > today) && (
                  <p className="small muted">
                    {item.cycles.filter(({ start }) => start > today).map(({ number, start }) => t("Siklus {number} mulai {date}", { number, date: formatShort(start, t) })).join(", ")}
                  </p>
                )}
                <span className="phase-more">{t("Lihat detail fase {name}", { name: t(item.name) })}</span>
              </Link>
            );
          })}
          </div>
        </section>
        ) },
      ]} />
    </>
  );
}
