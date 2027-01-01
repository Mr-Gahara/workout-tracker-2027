// Perbandingan intake antarhari, pola makan, dan saran kalau targetnya belum terpenuhi.

import { dietTarget, isFasting, mealCount, mealsEaten, slotsAt, type Diet, type Meals } from "./diet.ts";
import { FOODS } from "./food.ts";
import type { Intake, Target } from "./input.ts";
import { dayTotal, menuSeed, type Entries } from "./meals.ts";
import { END, START, addDays, dateRange, planFor } from "./plan.ts";
import type { Checks } from "./stats.ts";

// Sama dengan batas centang intake: meleset 100 kkal atau 10 g protein tidak masalah.
const KCAL_SLACK = 100;
const PROTEIN_SLACK = 10;
/** Kelebihan sebanyak ini perlu dijaga. */
const KCAL_OVER = 300;

export type IntakeData = { intake: Intake; diet: Diet; meals: Meals; entries: Entries; checks: Checks };
export type IntakeDay = {
  date: string;
  target: Target;
  /** Null berarti tidak dicatat, jadi tidak dihitung kurang. */
  total: (number | null)[];
  /** Intake-nya tercentang. */
  met: boolean;
};

const dayInput = ({ intake, diet, entries }: IntakeData, date: string) => ({
  target: dietTarget(intake, diet, planFor(date)!), seed: menuSeed(date), fasting: isFasting(diet, date), count: mealCount(diet, date), entries: entries[date] ?? {},
});

export function intakeDay(data: IntakeData, date: string): IntakeDay {
  const input = dayInput(data, date);
  // Kolom yang dikosongkan tersimpan 0, dan serat atau air dari menu memang tidak dihitung.
  const total = dayTotal({ ...input, eaten: mealsEaten(data.diet, data.meals, date) }).map((value) => value || null);
  return { date, target: input.target, total, met: data.checks[date]?.includes("intake") ?? false };
}

export const intakeDays = (data: IntakeData, today: string) => dateRange(START, today < END ? today : END).map((date) => intakeDay(data, date));

export const isRecorded = ({ total }: IntakeDay) => total[0] !== null;
export const percentOf = ({ total, target }: IntakeDay, i: number) => (total[i] === null ? null : Math.round((total[i] / target[i]) * 100));

/** Rata-rata dari hari yang dicatat saja, dengan persen terhadap target masing-masing hari. */
export function average(days: IntakeDay[], i: number) {
  const known = days.filter(({ total }) => total[i] !== null);
  if (known.length === 0) return null;
  const mean = (value: (day: IntakeDay) => number) => known.reduce((sum, day) => sum + value(day), 0) / known.length;
  return { value: mean(({ total }) => total[i]!), percent: Math.round(mean((day) => percentOf(day, i)!)), gap: mean(({ total, target }) => target[i] - total[i]!), days: known.length };
}

/** Tambahan makanan untuk menutup kekurangan. Proteinnya dulu, sisanya dari nasi. */
export type Extra = { eggs: number; rice: number; /** Kurangnya terlalu banyak untuk dikejar sekaligus. */ large: boolean };

export function extraFood(kcal: number, protein: number): Extra {
  const wantedEggs = protein > PROTEIN_SLACK ? Math.ceil(protein / FOODS.telur.protein) : 0;
  const eggs = Math.min(3, wantedEggs);
  const rest = kcal - eggs * FOODS.telur.kcal;
  const wantedRice = rest > KCAL_SLACK ? Math.round((rest / FOODS.nasi.kcal) * 2) * 50 : 0;
  const rice = Math.min(200, wantedRice);
  return { eggs, rice, large: wantedEggs > eggs || wantedRice > rice };
}

export type TodayAdvice =
  | { kind: "cukup" }
  | { kind: "lebih"; kcal: number }
  /** Makan yang tersisa sudah cukup untuk sampai target. */
  | { kind: "lanjut"; left: number[] }
  | { kind: "tambah"; left: number[]; kcal: number; protein: number; extra: Extra };

/** Yang perlu dilakukan hari ini, atau null kalau belum ada makan yang dicatat. */
export function todayAdvice(data: IntakeData, date: string): TodayAdvice | null {
  const input = dayInput(data, date);
  const slots = slotsAt(data.diet, date);
  const eaten = mealsEaten(data.diet, data.meals, date);
  const gaps = (taken: number[]) => {
    const total = dayTotal({ ...input, eaten: taken });
    return { kcal: Math.round(input.target[0] - total[0]), protein: Math.round(input.target[1] - total[1]) };
  };
  const enough = ({ kcal, protein }: { kcal: number; protein: number }) => kcal <= KCAL_SLACK && protein <= PROTEIN_SLACK;
  if (eaten.length === 0) return null;
  const now = gaps(eaten);
  if (now.kcal <= -KCAL_OVER) return { kind: "lebih", kcal: -now.kcal };
  if (enough(now)) return { kind: "cukup" };
  const left = slots.filter((slot) => !eaten.includes(slot));
  const later = gaps(slots);
  if (left.length > 0 && enough(later)) return { kind: "lanjut", left };
  return { kind: "tambah", left, kcal: Math.max(0, later.kcal), protein: Math.max(0, later.protein), extra: extraFood(later.kcal, later.protein) };
}

export type Habit =
  | { kind: "terlewat"; slot: number; times: number }
  | { kind: "kurang"; kcal: number; protein: number; extra: Extra }
  | { kind: "lebih"; kcal: number }
  | { kind: "naik-turun"; low: number; high: number }
  | { kind: "serat" | "air"; percent: number };

const WEEK = 7;
/** Di bawah ini polanya belum kelihatan. */
export const ENOUGH_DAYS = 3;
const MAX_HABITS = 3;

/** Ringkasan seminggu terakhir. Hari ini tidak ikut karena belum selesai. */
export function intakeWeek(data: IntakeData, today: string) {
  const days = intakeDays(data, today);
  const past = days.filter(({ date }) => date < today);
  const week = past.slice(-WEEK);
  const before = past.slice(-2 * WEEK, -WEEK);
  const recorded = week.filter(isRecorded);

  const slots = slotsAt(data.diet, today <= END ? today : END).map((slot) => {
    const due = recorded.filter(({ date }) => slotsAt(data.diet, date).includes(slot));
    return { slot, total: due.length, done: due.filter(({ date }) => data.meals[date]?.includes(slot)).length };
  });

  let streak = 0;
  for (const { date, met } of days) streak = met ? streak + 1 : date === today ? streak : 0;
  const yesterday = past.at(-1)?.date === addDays(today, -1) ? past.at(-1)! : null;

  return {
    days, week, before, yesterday, slots, streak,
    today: days.at(-1)?.date === today ? days.at(-1)! : null,
    recorded: recorded.length,
    met: week.filter(({ met }) => met).length,
    habits: recorded.length < ENOUGH_DAYS ? null : habits(data, recorded),
  };
}

function habits(data: IntakeData, recorded: IntakeDay[]): Habit[] {
  const found: Habit[] = [];
  const average0 = average(recorded, 0)!;
  const protein = average(recorded, 1);

  // Makan yang terlewat baru jadi masalah kalau target hari itu tidak tercapai.
  const short = recorded.filter(({ met }) => !met);
  const missed = [0, 1, 2, 3, 4]
    .map((slot) => ({ slot, times: short.filter(({ date }) => slotsAt(data.diet, date).includes(slot) && !data.meals[date]?.includes(slot)).length }))
    .reduce((most, item) => (item.times > most.times ? item : most));
  if (missed.times >= 2) found.push({ kind: "terlewat", ...missed });
  else if (average0.gap > KCAL_SLACK || (protein && protein.gap > PROTEIN_SLACK)) {
    const gap = { kcal: Math.max(0, Math.round(average0.gap)), protein: Math.max(0, Math.round(protein?.gap ?? 0)) };
    found.push({ kind: "kurang", ...gap, extra: extraFood(gap.kcal, gap.protein) });
  }
  if (average0.gap <= -KCAL_OVER) found.push({ kind: "lebih", kcal: Math.round(-average0.gap) });

  const percents = recorded.map((day) => percentOf(day, 0)!);
  const [low, high] = [Math.min(...percents), Math.max(...percents)];
  if (high - low >= 40) found.push({ kind: "naik-turun", low, high });

  for (const [kind, i] of [["air", 5], ["serat", 4]] as const) {
    const value = average(recorded, i);
    if (value && value.days >= ENOUGH_DAYS && value.percent < 85) found.push({ kind, percent: value.percent });
  }
  return found.slice(0, MAX_HABITS);
}
