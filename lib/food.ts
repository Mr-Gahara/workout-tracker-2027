import { ID, decimal, type Translate } from "./i18n.ts";
import type { Target } from "./input.ts";

// Kandungan per porsi dari Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014).
type Food = { name: string; portion: string; grams: number; kcal: number; protein: number; carbs: number; fat: number };
export const FOODS = {
  nasi: { name: "Nasi putih", portion: "¾ gelas", grams: 100, kcal: 175, protein: 4, carbs: 40, fat: 0 },
  ayam: { name: "Ayam tanpa kulit", portion: "1 potong sedang", grams: 40, kcal: 50, protein: 7, carbs: 0, fat: 2 },
  telur: { name: "Telur ayam", portion: "1 butir", grams: 55, kcal: 75, protein: 7, carbs: 0, fat: 5 },
  tempe: { name: "Tempe", portion: "2 potong sedang", grams: 50, kcal: 80, protein: 6, carbs: 8, fat: 3 },
} satisfies Record<string, Food>;
export type FoodId = keyof typeof FOODS;

const half = (value: number) => Math.round(value * 2) / 2;
const grams = (value: number) => `${Math.round(value / 10) * 10} g`;

/** Jumlah satu makanan saja yang setara dengan target. */
export function equivalents([kcal, protein, carbs, fat, fiber, water]: Target, t: Translate = ID) {
  const number = (value: number) => decimal(value, t);
  const rice = (carbs / FOODS.nasi.carbs) * 100;
  const chicken = Math.round(protein / FOODS.ayam.protein);
  const egg = Math.round(protein / FOODS.telur.protein);
  const tempe = protein / FOODS.tempe.protein;
  return [
    {
      label: t("Kalori"), amount: `${kcal} ${t("kkal")}`,
      equals: [t("{amount} porsi nasi 100 g", { amount: number(half(kcal / 175)) })],
      note: t("Kalori adalah total energi dari semua makanan, jadi tidak perlu dicari terpisah. Kalau protein, karbo, dan lemak terpenuhi, kalorinya ikut terpenuhi."),
    },
    {
      label: t("Protein"), amount: `${protein} g`,
      equals: [
        t("{n} potong ayam ({g})", { n: chicken, g: grams(chicken * 40) }),
        t("{n} butir telur", { n: egg }),
        t("{n} potong tempe ({g})", { n: Math.round(tempe * 2), g: grams(tempe * 50) }),
      ],
      note: t("1 potong ayam atau 1 butir telur sekitar 7 g protein. 1 potong tempe sekitar 3 g."),
    },
    {
      label: t("Karbo"), amount: `${carbs} g`,
      equals: [t("{g} nasi, sekitar {cups} gelas atau {plates} piring", { g: grams(rice), cups: number(half((rice / 100) * 0.75)), plates: number(half(rice / 200)) })],
      note: t("100 g nasi sekitar 40 g karbo. 1 piring dihitung 200 g nasi."),
    },
    {
      label: t("Lemak"), amount: `${fat} g`,
      equals: [t("{n} sendok teh minyak", { n: Math.round(fat / 5) }), t("{n} butir telur", { n: Math.round(fat / 5) })],
      note: t("Minyak untuk menggoreng, santan, dan kacang ikut dihitung."),
    },
    {
      label: t("Serat"), amount: `${fiber} g`,
      equals: [t("{n} gelas sayur matang", { n: Math.round(fiber / 2.5) })],
      note: t("Perkiraan kasar: 1 gelas sayur 2–3 g, 1 pisang 1–2 g. Kacang merah, kacang hijau, dan tempe juga banyak seratnya."),
    },
    {
      label: t("Air"), amount: `${number(water)} ${t("liter")}`,
      equals: [t("{n} gelas ukuran 250 ml", { n: Math.round(water / 0.25) })],
      note: t("Minum dibagi sepanjang hari."),
    },
  ];
}
