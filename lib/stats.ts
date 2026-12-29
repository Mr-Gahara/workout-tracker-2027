import { CYCLES, MUSCLES, START, END, dateRange, planFor, type ItemId } from "./plan.ts";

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
function tally(checks: Checks, from: string, to: string, today: string, only?: ItemId): Tally {
  const result = { done: 0, total: 0 };
  for (const date of dateRange(from, to < today ? to : today)) {
    for (const item of planFor(date)?.items ?? []) {
      if (only && item !== only) continue;
      const done = (checks[date] ?? []).includes(item);
      if (date === today && !done) continue;
      result.total += 1;
      if (done) result.done += 1;
    }
  }
  return result;
}

export function itemTallies(checks: Checks, today: string) {
  const items: ItemId[] = ["calisthenics", "kardio", "intake", ...MUSCLES];
  return items.map((item) => ({ item, ...tally(checks, START, END, today, item) }));
}

export const overallTally = (checks: Checks, today: string) => tally(checks, START, END, today);

export const cycleTallies = (checks: Checks, today: string) =>
  CYCLES.map((cycle) => ({ ...cycle, ...tally(checks, cycle.start, cycle.end, today) }));
