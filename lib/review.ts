// Membandingkan hasil tes dengan tes sebelumnya, lalu mencari sebabnya dari centangan dan berat badan.

import type { CycleTest, Weight } from "./db.ts";
import { estimateAt, type Estimate } from "./input.ts";
import { CYCLES, addDays, type ItemId } from "./plan.ts";
import { percent, tally, type Checks, type Tally } from "./stats.ts";

export type TestName = Exclude<keyof CycleTest, "cycle">;
export const TESTS: { name: TestName; label: string; unit: string }[] = [
  { name: "pushup_knee", label: "Push-up lutut", unit: "kali" },
  { name: "pushup", label: "Push-up", unit: "kali" },
  { name: "squat", label: "Squat", unit: "kali" },
  { name: "plank", label: "Plank", unit: "detik" },
];

export const VERDICT = {
  naik: "Naik dari siklus {cycle}. Latihanmu berhasil.",
  campur: "Sebagian naik, sebagian turun dari siklus {cycle}.",
  sama: "Belum naik dari siklus {cycle}. Ada yang perlu dibenahi.",
  turun: "Turun dari siklus {cycle}. Ada yang perlu dibenahi.",
};

export type Tip = { text: string; values: Record<string, number> };
export type Review = {
  cycle: number;
  previous: number;
  verdict: keyof typeof VERDICT;
  rows: { name: TestName; before: number | null; after: number | null; change: number | null }[];
  training: Tally;
  intake: Tally;
  tips: Tip[];
};

const tip = (text: string, values: Tip["values"] = {}): Tip => ({ text, values });
/** Di bawah ini latihan atau makan dianggap terlalu sering bolong. */
const ENOUGH = 80;
const isLow = (part: Tally) => (percent(part) ?? 100) < ENOUGH;

const GROUPS: { tests: TestName[]; items: ItemId[]; missed: (part: Tally) => Tip; steady: Tip }[] = [
  {
    tests: ["pushup_knee", "pushup"], items: ["dada", "lengan"],
    missed: (part) => tip("Push-up masih kurang: latihan dada dan lengan baru selesai {done} dari {total}. Usahakan Senin dan Selasa tidak bolong.", part),
    steady: tip("Push-up masih kurang padahal latihannya rutin. Turun lebih pelan sampai dada dekat lantai. Kalau gerakannya mulai tidak rapi, pakai versi lebih mudah."),
  },
  {
    tests: ["squat"], items: ["kaki"],
    missed: (part) => tip("Squat belum naik: latihan kaki baru selesai {done} dari {total}. Usahakan Rabu tidak bolong.", part),
    steady: tip("Squat belum naik padahal latihannya rutin. Turun lebih pelan dan lebih dalam. Kalau di akhir set masih sanggup lebih dari 3 kali lagi, pakai versi lebih sulit."),
  },
  {
    tests: ["plank"], items: ["core"],
    missed: (part) => tip("Plank belum naik: latihan core baru selesai {done} dari {total}. Usahakan Jumat dan Sabtu tidak bolong.", part),
    steady: tip("Plank belum naik padahal latihannya rutin. Kencangkan perut dan pantat sejak awal. Kalau terasa ringan, tahan 5 detik lebih lama."),
  },
];

type Data = { tests: CycleTest[]; checks: Checks; weights: Weight[]; estimate: Estimate | null; today: string };

/** null kalau belum ada tes sebelumnya untuk dibandingkan. */
export function reviewTest(cycle: number, { tests, checks, weights, estimate, today }: Data): Review | null {
  const current = tests.find((row) => row.cycle === cycle);
  const last = tests.filter((row) => row.cycle < cycle).at(-1);
  if (!current || !last) return null;

  const rows = TESTS.map(({ name }) => {
    const [before, after] = [last[name], current[name]];
    return { name, before, after, change: before === null || after === null ? null : after - before };
  });
  const up = rows.filter(({ change }) => change !== null && change > 0).length;
  const down = rows.filter(({ change }) => change !== null && change < 0).length;
  const verdict = up > down ? "naik" : up < down ? "turun" : up > 0 ? "campur" : "sama";

  // Yang dinilai adalah latihan di antara dua tes.
  const from = CYCLES[last.cycle - 1].start;
  const to = addDays(CYCLES[cycle - 1].start, -1);
  const count = (match: (item: ItemId) => boolean) => tally(checks, from, to, today, match);
  const training = count((item) => item !== "intake");
  const intake = count((item) => item === "intake");

  const tips: Tip[] = [];
  if (verdict === "naik") tips.push(tip("Lanjutkan cara latihanmu. Kalau semua set mulai terasa ringan, pakai versi lebih sulit."));
  for (const { tests: names, items, missed, steady } of GROUPS) {
    const changes = rows.filter(({ name, change }) => names.includes(name) && change !== null).map(({ change }) => change!);
    const improved = changes.some((change) => change > 0) && !changes.some((change) => change < 0);
    if (changes.length === 0 || improved) continue;
    const part = count((item) => items.includes(item));
    tips.push(isLow(part) ? missed(part) : steady);
  }
  if (verdict !== "naik") {
    if (isLow(intake)) {
      tips.push(tip("Target makan baru tercapai {done} dari {total} hari. Otot butuh makan yang cukup supaya bertambah kuat, jadi benahi ini juga.", intake));
    }
    const weight = weights.filter(({ date }) => date >= from && date <= to).at(-1);
    const expected = weight && estimate && estimateAt(estimate, weight.date);
    const gaining = estimate && estimateAt(estimate, to)! > estimateAt(estimate, from)!;
    if (weight && expected && gaining && expected - weight.kg > 0.5) {
      tips.push(tip("Beratmu {gap} kg di bawah perkiraan plan. Ikuti saran kalori di Badan, tab Berat.", { gap: Math.round((expected - weight.kg) * 10) / 10 }));
    }
    tips.push(
      tip("Tidur tidak dicatat di web ini, jadi cek sendiri. Usahakan 7–9 jam semalam, apalagi di malam sebelum tes."),
      tip("Badan yang capek di hari tes juga bisa menurunkan angka. Lakukan tes dengan urutan dan jam yang sama tiap siklus."),
    );
  }
  return { cycle, previous: last.cycle, verdict, rows, training, intake, tips };
}
