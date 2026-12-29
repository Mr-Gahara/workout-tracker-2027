import {
  MONTH_NAMES, MUSCLES, START, END, addDays, dateRange, formatShort, isMuscle, mondayOf, planFor, type ItemId,
} from "./plan.ts";
import { ID, type Translate } from "./i18n.ts";

/** Item yang sudah dicentang, per tanggal. */
export type Checks = Record<string, ItemId[]>;
export type DayStatus = "lengkap" | "sebagian" | "bolong" | "hari-ini" | "nanti";
export type Tally = { done: number; total: number };

export const percent = ({ done, total }: Tally) =>
  total === 0 ? null : Math.floor((done / total) * 100);

function countDone(checks: Checks, date: string) {
  const items = planFor(date)?.items ?? [];
  const checked = checks[date] ?? [];
  return { done: items.filter((item) => checked.includes(item)).length, total: items.length };
}

export function dayStatus(checks: Checks, date: string, today: string): DayStatus {
  if (date > today) return "nanti";
  const { done, total } = countDone(checks, date);
  if (done === total) return "lengkap";
  if (date === today) return "hari-ini";
  return done > 0 ? "sebagian" : "bolong";
}

export function streaks(checks: Checks, today: string) {
  let run = 0;
  let best = 0;
  for (const date of dateRange(START, today < END ? today : END)) {
    const status = dayStatus(checks, date, today);
    // Hari ini yang belum lengkap belum memutus streak.
    if (status === "hari-ini") break;
    run = status === "lengkap" ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return { current: run, best };
}

/** Hari ini baru dihitung untuk item yang sudah dicentang, supaya angkanya tidak turun tiap pagi. */
export function tally(checks: Checks, from: string, to: string, today: string, match?: (item: ItemId) => boolean): Tally {
  const result = { done: 0, total: 0 };
  for (const date of dateRange(from, to < today ? to : today)) {
    for (const item of planFor(date)?.items ?? []) {
      if (match && !match(item)) continue;
      const done = (checks[date] ?? []).includes(item);
      if (date === today && !done) continue;
      result.total += 1;
      if (done) result.done += 1;
    }
  }
  return result;
}

export function itemTallies(checks: Checks, today: string) {
  const items: ItemId[] = [...MUSCLES, "kardio", "intake"];
  return items.map((item) => ({ item, ...tally(checks, START, END, today, (other) => other === item) }));
}

export const overallTally = (checks: Checks, today: string) => tally(checks, START, END, today);

export type Period = {
  key: string;
  label: string;
  title: string;
  from: string;
  to: string;
  overall: Tally;
  parts: { label: string; tally: Tally }[];
  days: Record<"lengkap" | "sebagian" | "bolong", number>;
};

function period(checks: Checks, today: string, label: string, title: string, from: string, to: string): Period {
  const days = { lengkap: 0, sebagian: 0, bolong: 0 };
  for (const date of dateRange(from, to)) {
    const status = dayStatus(checks, date, today);
    if (status in days) days[status as keyof typeof days] += 1;
  }
  const part = (name: string, match: (item: ItemId) => boolean) => ({ label: name, tally: tally(checks, from, to, today, match) });
  return {
    key: from, label, title, from, to, days,
    overall: tally(checks, from, to, today),
    parts: [
      part("Otot target", isMuscle),
      part("Kardio", (item) => item === "kardio"),
      part("Intake", (item) => item === "intake"),
    ],
  };
}

/** Minggu (Senin sampai Minggu) yang sudah dimulai. */
export function weeklyPeriods(checks: Checks, today: string, t: Translate = ID): Period[] {
  const last = today < END ? today : END;
  const periods: Period[] = [];
  for (let monday = mondayOf(START); monday <= last; monday = addDays(monday, 7)) {
    const from = monday < START ? START : monday;
    const to = addDays(monday, 6);
    periods.push(period(checks, today, formatShort(from, t), `${formatShort(from, t)} – ${formatShort(to, t)}`, from, to));
  }
  return periods;
}

/** Bulan yang sudah dimulai. */
export function monthlyPeriods(checks: Checks, today: string, t: Translate = ID): Period[] {
  const months = Object.entries(Object.groupBy(dateRange(START, today < END ? today : END), (date) => date.slice(0, 7)));
  return months.map(([key]) => {
    const [year, month] = key.split("-").map(Number);
    const lastDay = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
    const name = t(MONTH_NAMES[month - 1]);
    return period(checks, today, name.slice(0, 3), `${name} ${year}`, `${key}-01`, lastDay < END ? lastDay : END);
  });
}
