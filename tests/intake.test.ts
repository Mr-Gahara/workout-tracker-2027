import assert from "node:assert/strict";
import { test } from "node:test";
import { NO_DIET, setFasting, setMealCount } from "../lib/diet.ts";
import { average, extraFood, intakeDay, intakeWeek, percentOf, todayAdvice, type IntakeData } from "../lib/intake.ts";
import type { Entries } from "../lib/meals.ts";
import { addDays } from "../lib/plan.ts";

const rest = [2400, 120, 330, 70, 30, 3];
const workout = [2600, 125, 370, 75, 30, 3];
const data = (more: Partial<IntakeData> = {}): IntakeData => ({
  intake: Array(13).fill({ rest, latihan: workout, kardio: workout }), diet: NO_DIET, meals: {}, entries: {}, checks: {}, ...more,
});
const FULL = [0, 1, 3];
/** Mengisi beberapa hari berturut-turut dengan angka per makan yang sama. */
function filled(from: string, days: number, entry: (i: number) => number[], slots = FULL): Partial<IntakeData> {
  const meals: Record<string, number[]> = {};
  const entries: Entries = {};
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    meals[date] = slots;
    entries[date] = Object.fromEntries(slots.map((slot) => [slot, entry(i)]));
  }
  return { meals, entries };
}

test("yang tidak dicatat bukan berarti nol", () => {
  assert.deepEqual(intakeDay(data(), "2027-01-07").total, [null, null, null, null, null, null]);
  // Centang dari menu: serat dan air tidak diketahui.
  const menu = intakeDay(data({ meals: { "2027-01-07": FULL } }), "2027-01-07");
  assert.ok(menu.total.slice(0, 4).every((value) => value !== null));
  assert.deepEqual(menu.total.slice(4), [null, null]);
  // Dicentang langsung tanpa rincian makanan.
  const ticked = intakeDay(data({ checks: { "2027-01-07": ["intake"] } }), "2027-01-07");
  assert.equal(ticked.met, true);
  assert.equal(ticked.total[0], null);
});

test("rata-rata hanya dari hari yang dicatat, terhadap target hari itu", () => {
  const some = data({ ...filled("2027-01-07", 1, () => [800, 40, 110, 20, 0, 0.5]) });
  const days = ["2027-01-06", "2027-01-07"].map((date) => intakeDay(some, date));
  assert.equal(percentOf(days[1], 0), 100);
  const mean = average(days, 0)!;
  assert.deepEqual([mean.value, mean.percent, mean.days], [2400, 100, 1]);
  assert.equal(average(days, 4), null);
  // Target hari latihan lebih tinggi, jadi persennya lebih kecil untuk makan yang sama.
  assert.equal(percentOf(intakeDay(data(filled("2027-01-05", 1, () => [800, 40, 110, 20, 0, 0])), "2027-01-05"), 0), 92);
});

test("saran hari ini melihat makan yang masih tersisa", () => {
  const date = "2027-01-07";
  const advice = (meals: number[], entries: Record<number, number[]> = {}, diet = NO_DIET) => todayAdvice(data({ meals: { [date]: meals }, entries: { [date]: entries }, diet }), date);
  assert.equal(advice([]), null);
  // Pagi hari, sisanya sesuai menu sudah cukup: tidak menyuruh menambah apa-apa.
  assert.deepEqual(advice([0]), { kind: "lanjut", left: [1, 3] });
  assert.deepEqual(advice(FULL), { kind: "cukup" });
  // Semua sudah dicatat tapi kurang 300 kkal dan 20 g protein.
  const short = advice(FULL, { 0: [700, 30, 0, 0, 0, 0], 1: [700, 35, 0, 0, 0, 0], 3: [700, 35, 0, 0, 0, 0] });
  assert.deepEqual(short, { kind: "tambah", left: [], kcal: 300, protein: 20, extra: { eggs: 3, rice: 0, large: false } });
  // Sarapannya sedikit sekali: kurangnya dihitung sesudah makan yang tersisa.
  const light = advice([0], { 0: [50, 1, 0, 0, 0, 0] });
  assert.ok(light?.kind === "tambah" && light.left.length === 2 && light.kcal < 1000);
  assert.deepEqual(advice(FULL, { 0: [900, 40, 0, 0, 0, 0], 1: [900, 40, 0, 0, 0, 0], 3: [950, 40, 0, 0, 0, 0] }), { kind: "lebih", kcal: 350 });
  assert.equal(advice([0], {}, setFasting(NO_DIET, date, true))?.kind, "lanjut");
  assert.equal(advice([1, 3], {}, setMealCount(NO_DIET, date, 2))?.kind, "cukup");
});

test("tambahan makanan tidak dobel dan tidak berlebihan", () => {
  assert.deepEqual(extraFood(90, 8), { eggs: 0, rice: 0, large: false });
  // Dua telur sudah 150 kkal, jadi nasinya hanya untuk sisanya.
  assert.deepEqual(extraFood(330, 14), { eggs: 2, rice: 100, large: false });
  assert.deepEqual(extraFood(350, 0), { eggs: 0, rice: 200, large: false });
  assert.deepEqual(extraFood(1800, 90), { eggs: 3, rice: 200, large: true });
});

test("pola makan seminggu", () => {
  const today = "2027-01-14";
  const kinds = (more: Partial<IntakeData>) => intakeWeek(data(more), today).habits?.map(({ kind }) => kind);
  // Belum cukup hari untuk menilai.
  assert.equal(intakeWeek(data(), "2027-01-01").habits, null);
  assert.equal(intakeWeek(data(), "2027-01-01").yesterday, null);
  assert.equal(kinds(filled("2027-01-12", 2, () => [800, 40, 110, 20, 0, 0])), undefined);

  assert.deepEqual(kinds(filled("2027-01-07", 7, () => [850, 42, 110, 20, 0, 0])), []);
  assert.deepEqual(kinds(filled("2027-01-07", 7, () => [700, 35, 110, 20, 0, 0])), ["kurang"]);
  assert.deepEqual(kinds(filled("2027-01-07", 7, () => [1000, 42, 110, 20, 0, 0])), ["lebih"]);
  assert.deepEqual(kinds(filled("2027-01-07", 7, (i) => [i % 2 ? 1100 : 650, 42, 110, 20, 0, 0])), ["naik-turun"]);
  assert.deepEqual(kinds(filled("2027-01-07", 7, () => [850, 42, 110, 20, 3, 0.4])), ["air", "serat"]);
  // Yang terlewat disebut lebih dulu, bukan disuruh menambah porsi.
  const skipped = intakeWeek(data(filled("2027-01-07", 7, () => [850, 42, 110, 20, 0, 0], [1, 3])), today);
  assert.deepEqual(skipped.habits, [{ kind: "terlewat", slot: 0, times: 7 }]);
  assert.deepEqual(skipped.slots, [{ slot: 0, total: 7, done: 0 }, { slot: 1, total: 7, done: 7 }, { slot: 3, total: 7, done: 7 }]);

  const checks = Object.fromEntries(["2027-01-11", "2027-01-12", "2027-01-13"].map((date) => [date, ["intake" as const]]));
  const week = intakeWeek(data({ checks }), today);
  assert.deepEqual([week.streak, week.met, week.recorded, week.week.length], [3, 3, 0, 7]);
});
