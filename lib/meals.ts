import { ID, round2, type Translate } from "./i18n.ts";
import { mealNames, mealSlots } from "./diet.ts";
import type { Target } from "./input.ts";
import { START, daysBetween } from "./plan.ts";

// Takaran penukar dari Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014).
// Satu porsi lauk hewani di sini selalu berisi 7 g protein, jadi bisa saling menggantikan.

const RICE = { kcal: 175, protein: 4, carbs: 40, fat: 0 };
const TEMPE = { kcal: 80, protein: 6, carbs: 8, fat: 3 };
const VEGETABLE = { kcal: 25, protein: 1, carbs: 5, fat: 0 };
const FRUIT = { kcal: 50, protein: 0, carbs: 10, fat: 0 };
const OIL = { kcal: 50, protein: 0, carbs: 0, fat: 5 };
type Nutrition = typeof RICE;

const fraction = (value: number) => {
  const whole = Math.floor(value + 0.01);
  const rest = value - whole;
  const part = rest < 0.1 ? "" : rest < 0.29 ? "¼" : rest < 0.4 ? "⅓" : rest < 0.6 ? "½" : rest < 0.7 ? "⅔" : "¾";
  return `${whole || !part ? whole : ""}${part}`;
};

type Side = Nutrition & { name: string; dishes: string[]; amount: (portions: number, t: Translate) => string };
const lean = { kcal: 50, protein: 7, carbs: 0, fat: 2 };
const medium = { kcal: 75, protein: 7, carbs: 0, fat: 5 };
const third = (portions: number, t: Translate) => t("{amount} ekor sedang", { amount: fraction(portions / 3) });

const SIDES = {
  ayam: { name: "Ayam tanpa kulit", dishes: ["Ayam panggang", "Ayam kecap", "Soto ayam", "Ayam suwir"], amount: (n, t) => t("{n} potong sedang ({g} g)", { n, g: n * 40 }), ...lean },
  telur: { name: "Telur", dishes: ["Telur dadar", "Telur rebus", "Telur orak-arik", "Telur balado"], amount: (n, t) => t("{n} butir", { n }), ...medium },
  kembung: { name: "Ikan kembung", dishes: ["Kembung bakar", "Pepes kembung"], amount: third, ...lean },
  lele: { name: "Ikan lele", dishes: ["Lele goreng", "Mangut lele"], amount: third, ...lean },
  sapi: { name: "Daging sapi", dishes: ["Semur daging", "Tumis daging"], amount: (n, t) => t("{n} potong sedang ({g} g)", { n, g: n * 35 }), ...medium },
  udang: { name: "Udang", dishes: ["Tumis udang"], amount: (n, t) => t("{n} ekor sedang", { n: n * 5 }), ...lean },
  teri: { name: "Teri kering", dishes: ["Teri balado"], amount: (n, t) => t("{n} sendok makan", { n }), ...lean },
} satisfies Record<string, Side>;
type SideId = keyof typeof SIDES;

const MORNING: SideId[] = ["telur", "ayam", "teri"];
const MAIN: SideId[] = ["ayam", "kembung", "telur", "lele", "sapi", "udang"];
const VEGETABLES = ["Tumis kangkung", "Sayur bayam", "Sop wortel dan buncis", "Tumis sawi", "Tumis taoge", "Tumis kacang panjang", "Brokoli rebus"];
const FRUITS = ["1 pisang ambon", "1 potong besar pepaya", "2 jeruk manis", "2 potong sedang semangka"];

export type MealItem = { group: string; food: string; amount: string; swap?: string };
export type Meal = { slot: number; name: string; time: string; items: MealItem[]; kcal: number; protein: number; carbs: number; fat: number };
export type MealPlan = { meals: Meal[]; kcal: number; protein: number; carbs: number; fat: number };

type Slot = { id: number; name: string; time: string; rice: number; side: number; tempe: number; vegetable: number; fruit: number; oil: number };

/** Membagi satu per satu sesuai urutan, diulang sampai habis. */
function share(slots: Slot[], key: "rice" | "side" | "oil", total: number, step: number, order: number[]) {
  for (let i = 0; i * step < total; i++) slots.find(({ id }) => id === order[i % order.length])![key] += step;
}

const pick = <T>(list: T[], index: number) => list[((index % list.length) + list.length) % list.length];

/** Jam tiap waktu makan, berurutan sesuai nomornya. Dipakai menu dan pengingat. */
export const mealTimes = (fasting: boolean) =>
  fasting ? ["04.00", "18.30", "18.00", "20.30", "22.00"] : ["07.00", "12.00", "16.00", "19.00", "21.00"];

/** Menu 2 sampai 5 kali makan yang mendekati target. Seed yang berbeda memberi lauk dan sayur yang berbeda. */
export function mealPlan([kcal, protein, carbs, fat]: Target, seed: number, t: Translate = ID, fasting = false, count = 5): MealPlan {
  const names = mealNames(fasting);
  const times = mealTimes(fasting);
  const slot = (id: number, tempe: number, vegetable: number, fruit: number): Slot => ({
    id, name: names[id], time: times[id], tempe, vegetable, fruit, rice: 0, side: 0, oil: 0,
  });
  // Diurutkan menurut jam. Saat puasa, sahur dan berbuka yang paling banyak.
  const all = fasting
    ? [slot(0, 1, 1.5, 0), slot(2, 0, 0, 1), slot(1, 1, 1.5, 0), slot(3, 0, 1, 0), slot(4, 0, 0, 1)]
    : [slot(0, 0, 1, 0), slot(1, 1, 1.5, 0), slot(2, 0, 0, 1), slot(3, 1, 1.5, 0), slot(4, 0, 0, 1)];
  const used = mealSlots(fasting, count);
  const slots = all.filter(({ id }) => used.includes(id));
  const big = (fasting ? [1, 0, 3] : [1, 3, 0]).filter((id) => used.includes(id));
  // Sayur dan buah dari waktu makan yang tidak dipakai dipindah ke makan besar.
  const unused = all.filter(({ id }) => !used.includes(id));
  const meal = (i: number) => slots.find(({ id }) => id === big[i % big.length])!;
  unused.filter(({ fruit }) => fruit > 0).forEach((_, i) => (meal(i).fruit += 1));
  for (const { vegetable } of unused) big.forEach((_, i) => (meal(i).vegetable += vegetable / big.length));
  const snacks = slots.filter(({ id }) => id === 2 || id === 4);
  const sum = (key: "tempe" | "vegetable" | "fruit") => slots.reduce((total, item) => total + item[key], 0);
  const fixed = (key: keyof Nutrition) => sum("tempe") * TEMPE[key] + sum("vegetable") * VEGETABLE[key] + sum("fruit") * FRUIT[key];

  const rice = Math.max(3, Math.round(((carbs - fixed("carbs")) / RICE.carbs) * 2) / 2);
  const side = Math.max(3, Math.round((protein - fixed("protein") - rice * RICE.protein) / 7));
  if (snacks[0]) snacks[0].rice = 1;
  if (snacks[1] && rice >= 7) snacks[1].rice = 1;
  share(slots, "rice", rice - snacks.reduce((sum, item) => sum + item.rice, 0), 0.5, big);
  share(slots, "side", side, 1, [...big, ...big, ...snacks.map(({ id }) => id)]);

  const sideIds: SideId[] = [
    fasting ? pick(MAIN, seed + 5) : pick(MORNING, seed), pick(MAIN, seed), "telur", pick(MAIN, seed + 1 + (Math.floor(seed / MAIN.length) % 4)), "telur",
  ];
  const sideTotal = (key: keyof Nutrition) => slots.reduce((total, item) => total + item.side * SIDES[sideIds[item.id]][key], 0);
  const base = (key: keyof Nutrition) => fixed(key) + rice * RICE[key] + sideTotal(key);
  let oil = Math.max(0, Math.round((fat - base("fat")) / OIL.fat));
  // Kelebihan kalori dipotong dari minyak, supaya proteinnya tetap cukup.
  while (oil > 0 && base("kcal") + oil * OIL.kcal > kcal + 100) oil -= 1;
  share(slots, "oil", oil, 1, big);

  const meals = slots.map((item): Meal => {
    const i = item.id;
    const chosen: Side = SIDES[sideIds[i]];
    const snack = i === 2 || i === 4;
    const items: MealItem[] = [];
    if (snack && item.rice > 0) {
      items.push({
        group: t("Karbo"), food: t(i === 2 ? "Ubi jalar" : "Roti tawar"), amount: t(i === 2 ? "1 biji sedang (135 g)" : "3 iris"),
        swap: t(i === 2 ? "3 iris roti, 1½ potong singkong, 2 kentang sedang, atau 100 g nasi" : "1 ubi sedang, 1½ potong singkong, 2 kentang sedang, atau 100 g nasi"),
      });
    } else if (item.rice > 0) {
      items.push({ group: t("Karbo"), food: t("Nasi putih"), amount: t("{g} g, sekitar {plates} piring", { g: item.rice * 100, plates: fraction(item.rice / 2) }) });
    }
    if (item.side > 0) {
      const options = (snack || (i === 0 && !fasting) ? MORNING : MAIN).filter((id) => id !== sideIds[i]);
      items.push({
        group: t("Lauk"), food: t(snack ? "Telur rebus" : pick(chosen.dishes, seed + i)), amount: chosen.amount(item.side, t),
        swap: options.map((id) => t("{food} {amount}", { food: t(SIDES[id].name).toLowerCase(), amount: SIDES[id].amount(item.side, t) })).join(t(", atau ")),
      });
    }
    if (item.tempe > 0) items.push({ group: t("Lauk nabati"), food: t("Tempe"), amount: t("2 potong sedang (50 g)"), swap: t("2 potong sedang tahu (100 g)") });
    if (item.vegetable > 0) {
      items.push({ group: t("Sayur"), food: t(pick(VEGETABLES, seed + i * 2)), amount: t("{n} gelas", { n: fraction(item.vegetable) }), swap: t("sayur apa saja") });
    }
    if (item.fruit > 0) {
      const fruit = pick(FRUITS, seed + i);
      items.push({ group: t("Buah"), food: t(fruit), amount: "", swap: FRUITS.filter((other) => other !== fruit).map((other) => t(other)).join(t(", atau ")) });
    }
    if (item.oil > 0) items.push({ group: t("Minyak masak"), food: t("Minyak goreng"), amount: t("{n} sendok teh", { n: item.oil }) });
    const total = (key: keyof Nutrition) =>
      item.rice * RICE[key] + item.side * chosen[key] + item.tempe * TEMPE[key] + item.vegetable * VEGETABLE[key] + item.fruit * FRUIT[key] + item.oil * OIL[key];
    return { slot: i, name: t(item.name), time: item.time, items, kcal: total("kcal"), protein: total("protein"), carbs: total("carbs"), fat: total("fat") };
  });

  return { meals, kcal: base("kcal") + oil * OIL.kcal, protein: base("protein"), carbs: base("carbs"), fat: base("fat") + oil * OIL.fat };
}

/** Menunya berganti tiap hari. */
export const menuSeed = (date: string) => daysBetween(START, date);

/** Isian manual per waktu makan. Angkanya berurutan sesuai NUTRIENTS. */
export type Entries = Record<string, Record<number, number[]>>;

type Day = { target: Target; seed: number; fasting: boolean; count: number; eaten: number[]; entries: Record<number, number[]> };

/** Isian yang cuma serat atau air tidak menggantikan makanan di menu. */
export const hasFood = (entry?: number[]) => entry !== undefined && entry.slice(0, 4).some((value) => value > 0);

/** Yang sudah masuk hari itu: dari isian manual, atau dari menu kalau cuma dicentang. Serat dan air hanya dari isian. */
export function dayTotal({ target, seed, fasting, count, eaten, entries }: Day): number[] {
  const { meals } = mealPlan(target, seed, ID, fasting, count);
  const menu = [0, 0, 0, 0, 0, 0];
  const own = [0, 0, 0, 0, 0, 0];
  for (const { slot, kcal, protein, carbs, fat } of meals) {
    const entry = entries[slot];
    const food = hasFood(entry);
    if (eaten.includes(slot) && !food) [kcal, protein, carbs, fat].forEach((value, i) => (menu[i] += value));
    // Air dan serat boleh dicatat sebelum makannya dicentang.
    if (entry && (eaten.includes(slot) || !food)) entry.forEach((value, i) => (own[i] += value));
  }
  // Menu hanya perkiraan, jadi dibulatkan. Isian sendiri tetap dengan angka di belakang komanya.
  return own.map((value, i) => round2(Math.round(menu[i]) + value));
}

/** Menurut plan, meleset 100 kkal atau 10 g protein tidak masalah. */
export function dayDone(day: Day): boolean {
  if (!day.eaten.some((slot) => hasFood(day.entries[slot]))) return day.eaten.length === day.count;
  const [kcal, protein] = dayTotal(day).map(Math.round);
  return kcal >= day.target[0] - 100 && protein >= day.target[1] - 10;
}
