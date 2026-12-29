import type { Target } from "./input.ts";

// Kandungan per porsi dari Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014).
type Food = { name: string; portion: string; grams: number; kcal: number; protein: number; carbs: number; fat: number };
export const FOODS = {
  nasi: { name: "Nasi putih", portion: "¾ gelas", grams: 100, kcal: 175, protein: 4, carbs: 40, fat: 0 },
  ayam: { name: "Ayam tanpa kulit", portion: "1 potong sedang", grams: 40, kcal: 50, protein: 7, carbs: 0, fat: 2 },
  telur: { name: "Telur ayam", portion: "1 butir", grams: 55, kcal: 75, protein: 7, carbs: 0, fat: 5 },
  tempe: { name: "Tempe", portion: "2 potong sedang", grams: 50, kcal: 80, protein: 6, carbs: 8, fat: 3 },
  sayur: { name: "Sayur matang", portion: "1 gelas", grams: 100, kcal: 25, protein: 1, carbs: 5, fat: 0 },
  pisang: { name: "Pisang ambon", portion: "1 buah", grams: 50, kcal: 50, protein: 0, carbs: 10, fat: 0 },
  minyak: { name: "Minyak untuk masak", portion: "1 sendok teh", grams: 5, kcal: 50, protein: 0, carbs: 0, fat: 5 },
} satisfies Record<string, Food>;
export type FoodId = keyof typeof FOODS;

const number = (value: number) => String(value).replace(".", ",");
const half = (value: number) => Math.round(value * 2) / 2;
const grams = (value: number) => `${Math.round(value / 10) * 10} g`;

/** Jumlah satu makanan saja yang setara dengan target. */
export function equivalents([kcal, protein, carbs, fat, fiber, water]: Target) {
  const rice = (carbs / FOODS.nasi.carbs) * 100;
  const chicken = Math.round(protein / FOODS.ayam.protein);
  const egg = Math.round(protein / FOODS.telur.protein);
  const tempe = protein / FOODS.tempe.protein;
  return [
    {
      label: "Kalori", amount: `${kcal} kkal`,
      equals: [`${number(half(kcal / 175))} porsi nasi 100 g`],
      note: "Kalori adalah total energi dari semua makanan, jadi tidak perlu dicari terpisah. Kalau protein, karbo, dan lemak terpenuhi, kalorinya ikut terpenuhi.",
    },
    {
      label: "Protein", amount: `${protein} g`,
      equals: [
        `${chicken} potong ayam (${grams(chicken * 40)})`,
        `${egg} butir telur`,
        `${Math.round(tempe * 2)} potong tempe (${grams(tempe * 50)})`,
      ],
      note: "1 potong ayam atau 1 butir telur sekitar 7 g protein. 1 potong tempe sekitar 3 g.",
    },
    {
      label: "Karbo", amount: `${carbs} g`,
      equals: [`${grams(rice)} nasi, sekitar ${number(half((rice / 100) * 0.75))} gelas atau ${number(half(rice / 200))} piring`],
      note: "100 g nasi sekitar 40 g karbo. 1 piring dihitung 200 g nasi.",
    },
    {
      label: "Lemak", amount: `${fat} g`,
      equals: [`${Math.round(fat / 5)} sendok teh minyak`, `${Math.round(fat / 5)} butir telur`],
      note: "Minyak untuk menggoreng, santan, dan kacang ikut dihitung.",
    },
    {
      label: "Serat", amount: `${fiber} g`,
      equals: [`${Math.round(fiber / 2.5)} gelas sayur matang`],
      note: "Perkiraan kasar: 1 gelas sayur 2–3 g, 1 pisang 1–2 g. Kacang merah, kacang hijau, dan tempe juga banyak seratnya.",
    },
    {
      label: "Air", amount: `${number(water)} liter`,
      equals: [`${Math.round(water / 0.25)} gelas ukuran 250 ml`],
      note: "Minum dibagi sepanjang hari.",
    },
  ];
}

/** Gabungan makanan sehari yang mendekati target. */
export function sampleDay([kcal, protein, carbs, fat]: Target) {
  const portions: Record<FoodId, number> = { nasi: 0, ayam: 0, telur: 2, tempe: 2, sayur: 3, pisang: 3, minyak: 0 };
  const total = (key: "kcal" | "protein" | "carbs" | "fat") =>
    (Object.keys(portions) as FoodId[]).reduce((sum, id) => sum + portions[id] * FOODS[id][key], 0);

  portions.nasi = Math.max(0, half((carbs - total("carbs")) / FOODS.nasi.carbs));
  portions.ayam = Math.max(0, Math.round((protein - total("protein")) / FOODS.ayam.protein));
  portions.minyak = Math.max(0, Math.round((fat - total("fat")) / FOODS.minyak.fat));
  // Kelebihan kalori dipotong dari minyak, supaya proteinnya tetap cukup.
  while (total("kcal") > kcal + 100 && portions.minyak > 0) portions.minyak -= 1;

  const count = (id: FoodId, unit: string, each = 1) => `${number(portions[id] * each)} ${unit}`;
  return {
    items: [
      { id: "nasi", amount: `${portions.nasi * 100} g (${number(half(portions.nasi / 2))} piring)` },
      { id: "ayam", amount: count("ayam", "potong sedang") },
      { id: "telur", amount: count("telur", "butir") },
      { id: "tempe", amount: count("tempe", "potong sedang", 2) },
      { id: "sayur", amount: count("sayur", "gelas") },
      { id: "pisang", amount: count("pisang", "buah") },
      { id: "minyak", amount: count("minyak", "sendok teh") },
    ].map(({ id, amount }) => ({ name: FOODS[id as FoodId].name, amount })),
    kcal: total("kcal"),
    protein: total("protein"),
    carbs: total("carbs"),
    fat: total("fat"),
  };
}
