// Penyesuaian kalori, mode naik bertahap, mode puasa, dan centang per makan.

import { estimateAt, targetFor, type Estimate, type Intake, type Target } from "./input.ts";
import { START, addDays, dateRange, daysBetween, type DayPlan } from "./plan.ts";
import { percent, tally, type Checks } from "./stats.ts";
import type { Weight } from "./db.ts";

/** Nilai yang berlaku mulai tanggal tertentu, jadi hari yang sudah lewat tidak ikut berubah. */
export type Dated<T> = { from: string; value: T }[];
export type Diet = {
  /** Selisih kalori dari plan. */
  calories: Dated<number>;
  fasting: Dated<boolean>;
  /** Berapa kali makan sehari. */
  count?: Dated<number>;
  /** Tanggal timbangan yang sarannya dibiarkan. */
  ignored: string | null;
};
export const NO_DIET: Diet = { calories: [], fasting: [], ignored: null };

const valueAt = <T>(list: Dated<T>, date: string, fallback: T): T => list.findLast(({ from }) => from <= date)?.value ?? fallback;
/** Mengganti nilai mulai tanggal ini. Rencana sesudahnya ikut dihapus. */
const setFrom = <T>(list: Dated<T>, ...next: Dated<T>): Dated<T> => [...list.filter(({ from }) => from < next[0].from), ...next];

export const caloriesAt = (diet: Diet, date: string) => valueAt(diet.calories, date, 0);
export const MEAL_COUNTS = [2, 3, 4, 5];
export const mealCount = (diet: Diet, date: string) => valueAt(diet.count ?? [], date, 3);
export const setMealCount = (diet: Diet, today: string, value: number): Diet => ({
  ...diet, count: setFrom(diet.count ?? [], { from: today, value }),
});
export const isFasting = (diet: Diet, date: string) => valueAt(diet.fasting, date, false);

/** Target hari itu. Selisih kalori diambil dari karbo, supaya protein untuk otot tetap. */
export function dietTarget(intake: Intake, diet: Diet, plan: DayPlan): Target {
  const kcal = caloriesAt(diet, plan.date);
  const target = targetFor(intake, plan);
  return target.map((value, i) => (i === 0 ? value + kcal : i === 2 ? value + Math.sign(kcal) * Math.round(Math.abs(kcal) / 20) * 5 : value));
}

// Naik bertahap: mulai 300 kkal di bawah target, naik 150 kkal tiap 4 hari.
const RAMP = [-300, -150, 0];
/** Target tidak pernah lebih rendah dari ini, supaya berat tidak turun. */
const MIN = -300;
const RAMP_DAYS = 4;

/** Selama masih ada kenaikan yang terjadwal, isinya tanggal target penuh. */
export function rampEnd(diet: Diet, today: string): string | null {
  const last = diet.calories.at(-1);
  return last && last.from > today ? last.from : null;
}

/** Target sebenarnya sesudah semua kenaikan selesai. */
const settled = (diet: Diet) => diet.calories.at(-1)?.value ?? 0;

export function startRamp(diet: Diet, today: string): Diet {
  if (rampEnd(diet, today)) return diet;
  const steps = RAMP.map((step, i) => ({ from: addDays(today, i * RAMP_DAYS), value: Math.max(MIN, settled(diet) + step) }));
  return { ...diet, calories: setFrom(diet.calories, ...steps) };
}

export const stopRamp = (diet: Diet, today: string): Diet =>
  rampEnd(diet, today) ? setCalories(diet, today, settled(diet)) : diet;

export const setCalories = (diet: Diet, today: string, value: number): Diet => ({
  ...diet, calories: setFrom(diet.calories, { from: today, value }),
});

export const setFasting = (diet: Diet, today: string, value: boolean): Diet => ({
  ...diet, fasting: setFrom(diet.fasting, { from: today, value }),
});

// Waktu makan bernomor 0 sampai 4. Nomornya tetap saat mode atau jumlah makan diganti, jadi centangannya tidak hilang.
const SLOTS: Record<number, number[]> = { 2: [1, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4] };
const FASTING_SLOTS: Record<number, number[]> = { ...SLOTS, 2: [0, 1] };
/** Waktu makan yang dipakai di hari itu. */
export const mealSlots = (fasting: boolean, count: number) => (fasting ? FASTING_SLOTS : SLOTS)[count];
export const slotsAt = (diet: Diet, date: string) => mealSlots(isFasting(diet, date), mealCount(diet, date));
/** Makan yang sudah dicentang, per tanggal. */
export type Meals = Record<string, number[]>;
export const mealNames = (fasting: boolean) =>
  fasting
    ? ["Sahur", "Makan berbuka", "Takjil", "Sesudah tarawih", "Sebelum tidur"]
    : ["Sarapan", "Makan siang", "Camilan sore", "Makan malam", "Sebelum tidur"];

export const mealsEaten = (diet: Diet, meals: Meals, date: string) =>
  slotsAt(diet, date).filter((slot) => meals[date]?.includes(slot));

const STEP = 150;
const MAX = 450;
/** Di bawah ini makannya belum cukup rutin untuk menilai target. */
const ENOUGH = 80;
/** Kenaikan terkecil dalam 2 minggu menurut plan: 0,1 kg per minggu. */
const MIN_GAIN = 0.2;
const FAST_GAIN = 0.5;

export type Advice =
  | { kind: "bertahap"; date: string }
  | { kind: "belum" }
  | { kind: "pas" | "lambat" | "cepat"; rate: number }
  | { kind: "rutinkan"; done: number; total: number; meal: number | null }
  | { kind: "tambah" | "kurangi"; next: number; rate: number; doctor: boolean }
  | { kind: "dokter" };

type Data = { diet: Diet; weights: Weight[]; checks: Checks; meals: Meals; estimate: Estimate | null; today: string };

/** Aturannya dari panduan-intake di plan: naik 0,1-0,3 kg per minggu itu pas. */
export function calorieAdvice({ diet, weights, checks, meals, estimate, today }: Data): Advice {
  const end = rampEnd(diet, today);
  if (end) return { kind: "bertahap", date: end };

  // Timbangan sebelum target terakhir berubah tidak menilai target yang sekarang.
  const since = diet.calories.at(-1)?.from ?? START;
  const rows = weights.filter(({ date }) => date >= since && date <= today);
  const last = rows.at(-1);
  const first = last && rows.findLast(({ date }) => date <= addDays(last.date, -14));
  if (!last || !first || daysBetween(last.date, today) >= 14) return { kind: "belum" };

  const now = caloriesAt(diet, today);
  const rate = (last.kg - first.kg) / (daysBetween(first.date, last.date) / 7);
  const above = (a: number, b: number) => a - b > 0.001;

  // Satu timbangan yang meleset tidak cukup untuk mengubah target.
  const recent = rows.filter(({ date }) => date > first.date).slice(-2);
  if (recent.every(({ kg }) => above(first.kg + MIN_GAIN, kg))) {
    const eaten = tally(checks, first.date, last.date, today, (item) => item === "intake");
    if ((percent(eaten) ?? 100) < ENOUGH) {
      return { kind: "rutinkan", ...eaten, meal: mostMissed(diet, checks, meals, first.date, last.date) };
    }
    if (now + STEP > MAX) return { kind: "dokter" };
    return { kind: "tambah", next: now + STEP, rate, doctor: now >= 2 * STEP || first.kg - last.kg >= 1 };
  }

  const weeks = [0, 7, 14, 21].map((days) => rows.find(({ date }) => date === addDays(last.date, -days))?.kg);
  const fast = [0, 1, 2].every((i) => weeks[i] !== undefined && weeks[i + 1] !== undefined && above(weeks[i]! - weeks[i + 1]!, FAST_GAIN));
  const expected = estimate && estimateAt(estimate, last.date);
  const behind = expected !== null && expected > last.kg;
  if (fast && !behind && now - STEP >= MIN) return { kind: "kurangi", next: now - STEP, rate, doctor: false };
  return { kind: rate < 0.095 ? "lambat" : rate > 0.305 ? "cepat" : "pas", rate };
}

/** Makan yang paling sering terlewat, atau null kalau tidak ada catatannya. */
function mostMissed(diet: Diet, checks: Checks, meals: Meals, from: string, to: string): number | null {
  const days = dateRange(from, to).filter((date) => meals[date]?.length && !checks[date]?.includes("intake"));
  const missed = [0, 1, 2, 3, 4].map((slot) => days.filter((date) => slotsAt(diet, date).includes(slot) && !meals[date].includes(slot)).length);
  const most = Math.max(...missed);
  return most > 0 ? missed.indexOf(most) : null;
}
