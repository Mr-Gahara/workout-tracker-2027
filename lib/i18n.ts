import { EN } from "./en.ts";

export type Lang = "id" | "en";
type Values = Record<string, string | number>;
/** Teks di kode ditulis dalam bahasa Indonesia. Terjemahannya ada di en.ts. */
export type Translate = ((text: string, values?: Values) => string) & { lang: Lang };

export const translator = (lang: Lang): Translate =>
  Object.assign(
    (text: string, values: Values = {}) => {
      const found = lang === "en" ? EN[text] ?? text : text;
      // "{n} day|{n} days": bentuk pertama untuk satu, kedua untuk lebih dari satu.
      const [one, many = one] = found.split("|");
      return (String(values.n) === "1" ? one : many).replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
    },
    { lang },
  );

export const ID = translator("id");

/** Dua angka di belakang koma, sama seperti isian yang disimpan. */
export const round2 = (value: number) => Math.round(value * 100) / 100;

/** Koma untuk bahasa Indonesia, titik untuk bahasa Inggris. */
export const decimal = (value: number | string, t: Translate) => (t.lang === "id" ? String(value).replace(".", ",") : String(value));

/** Berat seperti yang ditimbang: "60,25", "60,5", atau "60,0". */
export const weightText = (kg: number, t: Translate) => decimal(kg.toFixed(2).replace(/0$/, ""), t);

/** "20–30 detik per sisi" menjadi "20–30 seconds per side". */
export function doseText(dose: string, t: Translate) {
  const [, n, unit] = dose.match(/^(\S+) (.+)$/)!;
  return t(`{n} ${unit}`, { n });
}
