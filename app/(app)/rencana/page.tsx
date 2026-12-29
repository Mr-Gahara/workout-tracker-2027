import Link from "next/link";
import { Bar } from "@/components/bar";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks } from "@/lib/db";
import {
  END, ITEM_LABEL, PHASES, PLAN_START, addDays, dateRange, dayName, daysBetween, formatDate, formatShort,
  isMuscle, mondayOf, planFor, todayWib,
} from "@/lib/plan";
import { dayStatus, tally, type DayStatus } from "@/lib/stats";

const STATUS: Record<DayStatus, string> = {
  lengkap: "✓ Lengkap",
  sebagian: "Sebagian",
  bolong: "✕ Bolong",
  "hari-ini": "Hari ini",
  nanti: "",
};

function daySummary(date: string) {
  const plan = planFor(date)!;
  if (plan.rest) return "Rest";
  return [...plan.items.filter(isMuscle), ...plan.items.filter((item) => item === "kardio")]
    .map((item, i) => (i === 0 ? ITEM_LABEL[item] : ITEM_LABEL[item].toLowerCase()))
    .join(", ");
}

export default async function PlanPage() {
  await requireLogin();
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
          <h1>Rencana</h1>
          {before && <p>Fase pertama, Fondasi, mulai Senin, {formatDate(PLAN_START)}.</p>}
          {after && <p>Keempat fase sudah selesai.</p>}
          {!before && !after && (
            <p>
              Kamu di <strong>fase {phase.number} dari {PHASES.length}: {phase.name}</strong>, siklus {cycle} minggu {week}.
              Hari ke-{daysBetween(PLAN_START, today) + 1} dari {totalDays}.
            </p>
          )}
        </header>

        <section className="section">
          <h2>{before ? "Minggu pertama" : after ? "Minggu terakhir" : "Minggu ini"}</h2>
          <ul className="week">
            {dateRange(monday, addDays(monday, 6)).map((date) => (
              <li key={date} aria-current={date === today ? "date" : undefined}>
                <span>{dayName(date)}: {daySummary(date)}</span>
                <span className="muted">{STATUS[dayStatus(checks, date, today)]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="section">
          <h2>Empat fase</h2>
          <p className="muted">Ketuk fase untuk melihat gerakan, target, dan jadwalnya. Persentase dihitung dari centangan yang selesai.</p>
          <div className="phases">
          {PHASES.map((item) => {
            const current = today >= item.start && today <= item.end;
            const status = current ? "Sedang berjalan" : today > item.end ? "Selesai" : `Mulai ${formatShort(item.start)}`;
            return (
              <Link key={item.name} href={`/rencana/${item.slug}`} className="phase" aria-current={current ? "step" : undefined}>
                <div>
                  <div className="bar-head">
                    <h3>{item.number}. {item.name}</h3>
                    <span className="small muted">{status}</span>
                  </div>
                  <p className="small muted">{formatDate(item.start)} – {formatDate(item.end)}</p>
                </div>
                <p>{item.focus}</p>
                {today >= item.start && (
                  <ul className="bars">
                    <Bar label="Seluruh fase" tally={tally(checks, item.start, item.end, today)} />
                    {item.cycles.filter(({ start }) => start <= today).map(({ number, start, end }) => (
                      <Bar
                        key={number}
                        label={`Siklus ${number}`}
                        note={`${formatShort(start)} – ${formatShort(end)}${number === cycle && current ? ", sekarang" : ""}`}
                        tally={tally(checks, start, end, today)}
                      />
                    ))}
                  </ul>
                )}
                {item.cycles.some(({ start }) => start > today) && (
                  <p className="small muted">
                    {item.cycles.filter(({ start }) => start > today).map(({ number, start }) => `Siklus ${number} mulai ${formatShort(start)}`).join(", ")}
                  </p>
                )}
                <span className="phase-more">Lihat detail fase {item.name}</span>
              </Link>
            );
          })}
          </div>
        </section>
    </>
  );
}
