import { CYCLES, CYCLE_COUNT, END, daysBetween, type DayPlan } from "./plan.ts";

export const NOTE_MAX = 300;

/** Koma menjadi titik. "0," dan ",5" yang belum lengkap dibaca 0 dan 0,5. */
const cleanNumber = (text: string) => text.replace(/\s/g, "").replace(",", ".").replace(/^\.(?=\d)/, "0.").replace(/(?<=\d)\.$/, "");

/** Menerima "45,3" maupun "45.3". */
export function parseWeight(text: string): number | null {
  const clean = cleanNumber(text);
  if (!/^\d{2,3}(\.\d{1,2})?$/.test(clean)) return null;
  const value = Number(clean);
  return value >= 20 && value <= 300 ? value : null;
}

/** Kosong menjadi null, angka tidak wajar menjadi undefined. */
export function parseCount(text: string): number | null | undefined {
  const clean = text.trim();
  if (clean === "") return null;
  return /^\d{1,4}$/.test(clean) ? Number(clean) : undefined;
}

/** Batas wajar untuk sekali makan, berurutan sesuai NUTRIENTS. */
const MEAL_MAX = [5000, 500, 1000, 500, 200, 10];

/** Satu angka isian makan, dibulatkan ke dua angka di belakang koma. */
function parseAmount(text: string, max: number): number | null {
  if (!/^\d{1,4}(\.\d+)?$/.test(text)) return null;
  // "1.250" bisa berarti seribu lebih, jadi ditolak daripada tersimpan sebagai 1,25.
  if (/^[1-9]\d*\.\d{3}$/.test(text) && Number(text.replace(".", "")) <= max) return null;
  const value = Math.round(Number(text) * 100) / 100;
  return value <= max ? value : null;
}

/** Nomor kolom pertama yang angkanya tidak bisa dipakai, atau -1. */
export const wrongAmount = (texts: string[]) =>
  texts.map(cleanNumber).findIndex((text, i) => text !== "" && parseAmount(text, MEAL_MAX[i]) === null);

/** Isian satu makan. Yang kosong dihitung 0, dan null kalau semuanya kosong atau ada yang tidak wajar. */
export function parseMeal(texts: string[]): number[] | null {
  const clean = texts.map(cleanNumber);
  if (clean.every((text) => text === "") || wrongAmount(texts) !== -1) return null;
  const values = clean.map((text, i) => (text === "" ? 0 : parseAmount(text, MEAL_MAX[i])!));
  const [, protein, carbs, fat] = values;
  // 1 g protein atau karbo 4 kkal, 1 g lemak 9 kkal.
  if (clean[0] === "") values[0] = Math.round(protein * 4 + carbs * 4 + fat * 9);
  return values;
}

/** Perkiraan berat di awal tiap siklus, ditambah berat akhir di posisi terakhir. */
export type Estimate = number[];

/** Membaca bagian "PERKIRAAN BERAT PER SIKLUS" dari teks yang ditempel. */
export function parseEstimate(text: string): Estimate | null {
  const values: number[] = [];
  for (let cycle = 1; cycle <= CYCLE_COUNT; cycle++) {
    const match = text.match(new RegExp(`Siklus\\s+${cycle}\\s*:\\s*([\\d.,]+)\\s*kg`, "i"));
    const value = match && parseWeight(match[1]);
    if (!value) return null;
    values.push(value);
  }
  const last = text.match(/Akhir\s*:\s*([\d.,]+)\s*kg/i);
  const value = last && parseWeight(last[1]);
  return value ? [...values, value] : null;
}

export const NUTRIENTS = [
  { name: "kalori", label: "Kalori", unit: "kkal" },
  { name: "protein", label: "Protein", unit: "g" },
  { name: "karbo", label: "Karbo", unit: "g" },
  { name: "lemak", label: "Lemak", unit: "g" },
  { name: "serat", label: "Serat", unit: "g" },
  { name: "air", label: "Air", unit: "liter" },
] as const;

const DAY_KINDS = ["kardio", "latihan", "rest"] as const;
type DayKind = (typeof DAY_KINDS)[number];
/** Angka berurutan sesuai NUTRIENTS. */
export type Target = number[];
/** Target per siklus. Posisi 0 adalah siklus 1. */
export type Intake = Record<DayKind, Target>[];

/** Membaca baris "Siklus <nomor> <kardio|latihan|rest> : <enam angka dipisah garis miring>". */
export function parseIntake(text: string): Intake | null {
  const intake: Intake = [];
  for (let cycle = 1; cycle <= CYCLE_COUNT; cycle++) {
    const targets = {} as Record<DayKind, Target>;
    for (const kind of DAY_KINDS) {
      const match = text.match(new RegExp(`Siklus[ \\t]+${cycle}[ \\t]+${kind}[ \\t]*:([^\\n]*)`, "i"));
      const values = (match?.[1] ?? "").split("/").map((part) => part.trim().replace(",", "."));
      if (values.length !== NUTRIENTS.length || !values.every((value) => /^\d{1,5}(\.\d+)?$/.test(value))) return null;
      targets[kind] = values.map(Number);
    }
    intake.push(targets);
  }
  return intake;
}

/** Tanggal 1-3 Januari memakai target rest day siklus 1. */
export function targetFor(intake: Intake, plan: DayPlan): Target {
  const kind = plan.rest ? "rest" : plan.items.includes("kardio") ? "kardio" : "latihan";
  return intake[(plan.cycle ?? 1) - 1][kind];
}

export const estimatePoints = (estimate: Estimate) => [
  ...CYCLES.map((cycle, i) => ({ date: cycle.start, kg: estimate[i] })),
  { date: END, kg: estimate[CYCLE_COUNT] },
];

export function estimateAt(estimate: Estimate, date: string): number | null {
  const points = estimatePoints(estimate);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    if (date >= a.date && date <= b.date) {
      return a.kg + ((b.kg - a.kg) * daysBetween(a.date, date)) / daysBetween(a.date, b.date);
    }
  }
  return null;
}
