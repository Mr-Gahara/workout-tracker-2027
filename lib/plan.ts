// Jadwal 2027. Semua tanggal berupa teks "YYYY-MM-DD" menurut WIB.

import { ID, type Translate } from "./i18n.ts";

export const START = "2027-01-01";
export const PLAN_START = "2027-01-04";
export const END = "2028-01-02";
export const CYCLE_COUNT = 13;

export const MUSCLES = ["lengan", "dada", "kaki", "punggung", "bahu", "core"] as const;
export type Muscle = (typeof MUSCLES)[number];
export type ItemId = Muscle | "kardio" | "intake";

export const ITEM_LABEL: Record<ItemId, string> = {
  lengan: "Lengan",
  dada: "Dada",
  kaki: "Kaki",
  punggung: "Punggung",
  bahu: "Bahu",
  core: "Core",
  kardio: "Kardio",
  intake: "Intake",
};

const PHASE_INFO = [
  {
    name: "Fondasi",
    cycles: [1, 3],
    focus: "Membiasakan badan dan merapikan gerakan dasar.",
  },
  {
    name: "Bangun otot",
    cycles: [4, 6],
    focus: "Naik ke gerakan penuh dan mulai melatih satu sisi.",
  },
  {
    name: "Tambah kuat",
    cycles: [7, 9],
    focus: "Gerakan lebih berat dengan tumpuan lebih sulit.",
  },
  {
    name: "Naik level",
    cycles: [10, 13],
    focus: "Gerakan tersulit di plan ini.",
  },
];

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

/** Timbang badan dijadwalkan setiap Minggu. */
export const isWeighDay = (date: string) => inRange(date) && weekday(date) === 6;
export function nextWeighDay(date: string): string | null {
  const from = date < START ? START : date;
  const sunday = addDays(from, 6 - weekday(from));
  return sunday <= END ? sunday : null;
}

/** Tanggal hari ini di WIB. */
export const todayWib = (now: Date) => new Date(now.getTime() + WIB_MS).toISOString().slice(0, 10);

/** Waktu (ms) saat tanggal ini berakhir, yaitu 00.00 WIB hari berikutnya. */
export const lockTime = (date: string) => (toNumber(date) + 1) * DAY_MS - WIB_MS;

/** Tes awal siklus dibuka di minggu pertama siklus, dari Senin sampai Minggu. */
export function openTest(date: string): number | null {
  const plan = planFor(date);
  return plan?.week === 1 ? plan.cycle : null;
}
/** Di hari Minggu tes yang belum diisi tidak bisa ditunda lagi. */
export const isTestDeadline = (date: string) => openTest(date) !== null && weekday(date) === 6;
export const testDeadline = (cycle: number) => addDays(CYCLES[cycle - 1].start, 6);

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
    ? [...workout.muscles, ...(workout.cardio ? (["kardio"] as const) : []), "intake"]
    : ["intake"];
  return { date, cycle, week, rest: !workout, items };
}

export type Cycle = { number: number; phase: string; start: string; end: string };
export type Phase = Omit<(typeof PHASE_INFO)[number], "cycles"> & { slug: string; number: number; cycles: Cycle[]; start: string; end: string };

export const CYCLES: Cycle[] = Array.from({ length: CYCLE_COUNT }, (_, i) => {
  const start = addDays(PLAN_START, i * 28);
  return {
    number: i + 1,
    phase: PHASE_INFO.find(({ cycles }) => i + 1 <= cycles[1])!.name,
    start,
    end: addDays(start, 27),
  };
});

export const PHASES: Phase[] = PHASE_INFO.map((info, i) => {
  const cycles = CYCLES.slice(info.cycles[0] - 1, info.cycles[1]);
  return { ...info, slug: info.name.toLowerCase().replace(" ", "-"), number: i + 1, cycles, start: cycles[0].start, end: cycles[cycles.length - 1].end };
});

export const isMuscle = (item: ItemId): item is Muscle => (MUSCLES as readonly string[]).includes(item);

const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
export const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export const dayName = (date: string) => DAY_NAMES[weekday(date)];
export function formatDate(date: string, t: Translate = ID): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${t(MONTH_NAMES[month - 1])} ${year}`;
}
export function formatShort(date: string, t: Translate = ID): string {
  const [, month, day] = date.split("-").map(Number);
  return `${day} ${t(MONTH_NAMES[month - 1]).slice(0, 3)}`;
}
/** "Senin, 4 Januari 2027" */
export const fullDate = (date: string, t: Translate = ID) => `${t(dayName(date))}, ${formatDate(date, t)}`;
