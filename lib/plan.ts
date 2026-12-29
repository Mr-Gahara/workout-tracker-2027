// Jadwal 2027. Semua tanggal berupa teks "YYYY-MM-DD" menurut WIB.

export const START = "2027-01-01";
export const PLAN_START = "2027-01-04";
export const END = "2028-01-02";
export const CYCLE_COUNT = 13;

export const MUSCLES = ["lengan", "dada", "kaki", "punggung", "bahu", "core"] as const;
export type Muscle = (typeof MUSCLES)[number];
export type ItemId = Muscle | "calisthenics" | "kardio" | "intake";

export const ITEM_LABEL: Record<ItemId, string> = {
  lengan: "Lengan",
  dada: "Dada",
  kaki: "Kaki",
  punggung: "Punggung",
  bahu: "Bahu",
  core: "Core",
  calisthenics: "Calisthenics",
  kardio: "Kardio",
  intake: "Intake",
};

const PHASES = ["Fondasi", "Bangun otot", "Tambah kuat", "Naik level"];

type Workout = { muscles: Muscle[]; cardio: boolean };

const SAME_EVERY_WEEK: Record<number, Workout> = {
  0: { muscles: ["lengan"], cardio: true },
  1: { muscles: ["dada"], cardio: false },
  2: { muscles: ["kaki"], cardio: false },
};
// Minggu 1 dan 3 tiap siklus.
const FOUR_DAY_WEEK: Record<number, Workout> = {
  ...SAME_EVERY_WEEK,
  4: { muscles: ["punggung", "bahu", "core"], cardio: true },
};
// Minggu 2 dan 4 tiap siklus.
const FIVE_DAY_WEEK: Record<number, Workout> = {
  ...SAME_EVERY_WEEK,
  4: { muscles: ["punggung"], cardio: true },
  5: { muscles: ["bahu", "core"], cardio: true },
};

const DAY_MS = 86_400_000;
const WIB_MS = 7 * 3_600_000;

const toNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY_MS;
const toDate = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

export const addDays = (date: string, days: number) => toDate(toNumber(date) + days);
export const daysBetween = (from: string, to: string) => toNumber(to) - toNumber(from);

/** 0 = Senin, 6 = Minggu. */
export const weekday = (date: string) => (((toNumber(date) + 3) % 7) + 7) % 7;
export const mondayOf = (date: string) => addDays(date, -weekday(date));

/** Tanggal hari ini di WIB. */
export const todayWib = (now: Date) => new Date(now.getTime() + WIB_MS).toISOString().slice(0, 10);

/** Waktu (ms) saat tanggal ini berakhir, yaitu 00.00 WIB hari berikutnya. */
export const lockTime = (date: string) => (toNumber(date) + 1) * DAY_MS - WIB_MS;

export const inRange = (date: string) => date >= START && date <= END;

export function dateRange(from: string, to: string): string[] {
  const length = Math.max(0, daysBetween(from, to) + 1);
  return Array.from({ length }, (_, i) => addDays(from, i));
}

export type DayPlan = {
  date: string;
  /** null untuk 1-3 Januari, sebelum siklus 1 mulai. */
  cycle: number | null;
  week: number | null;
  rest: boolean;
  items: ItemId[];
};

export function planFor(date: string): DayPlan | null {
  if (!inRange(date)) return null;
  const offset = daysBetween(PLAN_START, date);
  if (offset < 0) return { date, cycle: null, week: null, rest: true, items: ["intake"] };

  const cycle = Math.floor(offset / 28) + 1;
  const week = Math.floor((offset % 28) / 7) + 1;
  const workout = (week % 2 === 1 ? FOUR_DAY_WEEK : FIVE_DAY_WEEK)[weekday(date)];
  const items: ItemId[] = workout
    ? [...workout.muscles, "calisthenics", ...(workout.cardio ? (["kardio"] as const) : []), "intake"]
    : ["intake"];
  return { date, cycle, week, rest: !workout, items };
}

export type Cycle = { number: number; phase: string; start: string; end: string };

export const CYCLES: Cycle[] = Array.from({ length: CYCLE_COUNT }, (_, i) => {
  const start = addDays(PLAN_START, i * 28);
  return {
    number: i + 1,
    phase: PHASES[Math.min(Math.floor(i / 3), PHASES.length - 1)],
    start,
    end: addDays(start, 27),
  };
});

const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
export const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export const dayName = (date: string) => DAY_NAMES[weekday(date)];
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}
export function formatShort(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return `${day} ${MONTH_NAMES[month - 1].slice(0, 3)}`;
}
