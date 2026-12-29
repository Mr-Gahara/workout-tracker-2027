import { CYCLES, CYCLE_COUNT, END, daysBetween } from "./plan.ts";

export const NOTE_MAX = 300;

/** Menerima "45,3" maupun "45.3". */
export function parseWeight(text: string): number | null {
  const clean = text.trim().replace(",", ".");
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
