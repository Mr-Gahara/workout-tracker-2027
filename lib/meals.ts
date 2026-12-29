import type { Target } from "./input.ts";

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

type Side = Nutrition & { name: string; dishes: string[]; amount: (portions: number) => string };
const lean = { kcal: 50, protein: 7, carbs: 0, fat: 2 };
const medium = { kcal: 75, protein: 7, carbs: 0, fat: 5 };
const third = (portions: number) => `${fraction(portions / 3)} ekor sedang`;

const SIDES = {
  ayam: { name: "Ayam tanpa kulit", dishes: ["Ayam panggang", "Ayam kecap", "Soto ayam", "Ayam suwir"], amount: (n) => `${n} potong sedang (${n * 40} g)`, ...lean },
  telur: { name: "Telur", dishes: ["Telur dadar", "Telur rebus", "Telur orak-arik", "Telur balado"], amount: (n) => `${n} butir`, ...medium },
  kembung: { name: "Ikan kembung", dishes: ["Kembung bakar", "Pepes kembung"], amount: third, ...lean },
  lele: { name: "Ikan lele", dishes: ["Lele goreng", "Mangut lele"], amount: third, ...lean },
  sapi: { name: "Daging sapi", dishes: ["Semur daging", "Tumis daging"], amount: (n) => `${n} potong sedang (${n * 35} g)`, ...medium },
  udang: { name: "Udang", dishes: ["Tumis udang"], amount: (n) => `${n * 5} ekor sedang`, ...lean },
  teri: { name: "Teri kering", dishes: ["Teri balado"], amount: (n) => `${n} sendok makan`, ...lean },
} satisfies Record<string, Side>;
type SideId = keyof typeof SIDES;

const MORNING: SideId[] = ["telur", "ayam", "teri"];
const MAIN: SideId[] = ["ayam", "kembung", "telur", "lele", "sapi", "udang"];
const VEGETABLES = ["Tumis kangkung", "Sayur bayam", "Sop wortel dan buncis", "Tumis sawi", "Tumis taoge", "Tumis kacang panjang", "Brokoli rebus"];
const FRUITS = ["1 pisang ambon", "1 potong besar pepaya", "2 jeruk manis", "2 potong sedang semangka"];

export type MealItem = { group: string; food: string; amount: string; swap?: string };
export type Meal = { name: string; time: string; items: MealItem[]; kcal: number; protein: number };
export type MealPlan = { meals: Meal[]; kcal: number; protein: number; carbs: number; fat: number };

type Slot = { name: string; time: string; rice: number; side: number; tempe: number; vegetable: number; fruit: number; oil: number };

/** Membagi satu per satu sesuai urutan, diulang sampai habis. */
function share(slots: Slot[], key: "rice" | "side" | "oil", total: number, step: number, order: number[]) {
  for (let i = 0; i * step < total; i++) slots[order[i % order.length]][key] += step;
}

const pick = <T>(list: T[], index: number) => list[((index % list.length) + list.length) % list.length];

/** Menu lima kali makan yang mendekati target. Seed yang berbeda memberi lauk dan sayur yang berbeda. */
export function mealPlan([kcal, protein, carbs, fat]: Target, seed: number): MealPlan {
  const slot = (name: string, time: string, tempe: number, vegetable: number, fruit: number): Slot => ({
    name, time, tempe, vegetable, fruit, rice: 0, side: 0, oil: 0,
  });
  const slots = [
    slot("Sarapan", "07.00", 0, 1, 0),
    slot("Makan siang", "12.00", 1, 1.5, 0),
    slot("Camilan sore", "16.00", 0, 0, 1),
    slot("Makan malam", "19.00", 1, 1.5, 0),
    slot("Sebelum tidur", "21.00", 0, 0, 1),
  ];
  const sum = (key: "tempe" | "vegetable" | "fruit") => slots.reduce((total, item) => total + item[key], 0);
  const fixed = (key: keyof Nutrition) => sum("tempe") * TEMPE[key] + sum("vegetable") * VEGETABLE[key] + sum("fruit") * FRUIT[key];

  const rice = Math.max(3, Math.round(((carbs - fixed("carbs")) / RICE.carbs) * 2) / 2);
  const side = Math.max(3, Math.round((protein - fixed("protein") - rice * RICE.protein) / 7));
  slots[2].rice = 1;
  if (rice >= 7) slots[4].rice = 1;
  share(slots, "rice", rice - slots[2].rice - slots[4].rice, 0.5, [1, 3, 0]);
  share(slots, "side", side, 1, [1, 3, 0, 1, 3, 0, 2, 4]);

  const sideIds: SideId[] = [
    pick(MORNING, seed), pick(MAIN, seed), "telur", pick(MAIN, seed + 1 + (Math.floor(seed / MAIN.length) % 4)), "telur",
  ];
  const sideTotal = (key: keyof Nutrition) => slots.reduce((total, item, i) => total + item.side * SIDES[sideIds[i]][key], 0);
  const base = (key: keyof Nutrition) => fixed(key) + rice * RICE[key] + sideTotal(key);
  let oil = Math.max(0, Math.round((fat - base("fat")) / OIL.fat));
  // Kelebihan kalori dipotong dari minyak, supaya proteinnya tetap cukup.
  while (oil > 0 && base("kcal") + oil * OIL.kcal > kcal + 100) oil -= 1;
  share(slots, "oil", oil, 1, [1, 3, 0]);

  const meals = slots.map((item, i): Meal => {
    const chosen: Side = SIDES[sideIds[i]];
    const snack = i === 2 || i === 4;
    const items: MealItem[] = [];
    if (snack && item.rice > 0) {
      items.push({
        group: "Karbo", food: i === 2 ? "Ubi jalar" : "Roti tawar", amount: i === 2 ? "1 biji sedang (135 g)" : "3 iris",
        swap: `${i === 2 ? "3 iris roti" : "1 ubi sedang"}, 1½ potong singkong, 2 kentang sedang, atau 100 g nasi`,
      });
    } else if (item.rice > 0) {
      items.push({ group: "Karbo", food: "Nasi putih", amount: `${item.rice * 100} g, sekitar ${fraction(item.rice / 2)} piring` });
    }
    if (item.side > 0) {
      const options = (snack || i === 0 ? MORNING : MAIN).filter((id) => id !== sideIds[i]);
      items.push({
        group: "Lauk", food: snack ? "Telur rebus" : pick(chosen.dishes, seed + i), amount: chosen.amount(item.side),
        swap: options.map((id) => `${SIDES[id].name.toLowerCase()} ${SIDES[id].amount(item.side)}`).join(", atau "),
      });
    }
    if (item.tempe > 0) items.push({ group: "Lauk nabati", food: "Tempe", amount: "2 potong sedang (50 g)", swap: "2 potong sedang tahu (100 g)" });
    if (item.vegetable > 0) {
      items.push({ group: "Sayur", food: pick(VEGETABLES, seed + i * 2), amount: `${fraction(item.vegetable)} gelas`, swap: "sayur apa saja" });
    }
    if (item.fruit > 0) {
      const fruit = pick(FRUITS, seed + i);
      items.push({ group: "Buah", food: fruit, amount: "", swap: FRUITS.filter((other) => other !== fruit).join(", atau ") });
    }
    if (item.oil > 0) items.push({ group: "Minyak masak", food: "Minyak goreng", amount: `${item.oil} sendok teh` });
    const total = (key: keyof Nutrition) =>
      item.rice * RICE[key] + item.side * chosen[key] + item.tempe * TEMPE[key] + item.vegetable * VEGETABLE[key] + item.fruit * FRUIT[key] + item.oil * OIL[key];
    return { name: item.name, time: item.time, items, kcal: total("kcal"), protein: total("protein") };
  });

  return { meals, kcal: base("kcal") + oil * OIL.kcal, protein: base("protein"), carbs: base("carbs"), fat: base("fat") + oil * OIL.fat };
}
