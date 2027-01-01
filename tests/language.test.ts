import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { EN } from "../lib/en.ts";
import { EXERCISE_FIGURES, WORK_LABEL } from "../lib/exercise-figures.ts";
import { HOW_TO, SESSIONS } from "../lib/exercises.ts";
import { guideFor } from "../lib/guide.ts";
import { ID, decimal, doseText, translator, weightText } from "../lib/i18n.ts";
import { mealNames } from "../lib/diet.ts";
import { mealPlan } from "../lib/meals.ts";
import { ITEM_LABEL, MONTH_NAMES, PHASES, PLAN_START, addDays, dateRange, dayName, fullDate, planFor } from "../lib/plan.ts";
import { TESTS, VERDICT } from "../lib/review.ts";
import { clipsFor } from "../lib/second-view.ts";

const en = translator("en");

/** Semua teks yang ditulis langsung di dalam t(...), fail(...), saved(...), dan tip(...). */
function textsInCode() {
  const found = new Set<string>();
  const files = ["app", "components", "lib"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((name) => /\.tsx?$/.test(name)).map((name) => `${folder}/${name}`),
  );
  for (const file of files) {
    const code = readFileSync(file, "utf8");
    // Label tab dan menu diterjemahkan oleh komponennya.
    for (const [, label] of code.matchAll(/\b(?:label|hint): (?:[^,\n]*\? )?"([^"]+)"/g)) found.add(label);
    for (const { index } of code.matchAll(/(?<![\w.$])(?:t|fail|saved|tip)\(/g)) {
      let depth = 0;
      for (let i = code.indexOf("(", index); i < code.length; i++) {
        if (code[i] === '"') {
          const end = code.indexOf('"', i + 1);
          const text = code.slice(i + 1, end);
          // Pembanding seperti view === "mingguan" bukan teks untuk dibaca.
          if (text && !/===? $/.test(code.slice(0, i))) found.add(text);
          i = end;
        } else if ("([{".includes(code[i])) depth++;
        else if (")]}".includes(code[i]) && --depth === 0) break;
        else if (code[i] === "," && depth === 1) break;
      }
    }
  }
  return found;
}

test("semua teks punya terjemahan bahasa Inggris", () => {
  const texts = textsInCode();
  assert.ok(texts.size > 250);
  const add = (...items: string[]) => items.forEach((item) => item && texts.add(item));

  for (const [name, { how, easier, harder }] of Object.entries(HOW_TO)) {
    add(name, how, easier, harder, ...clipsFor(name).map(({ angle }) => angle));
  }
  for (const { captions } of Object.values(EXERCISE_FIGURES)) add(...captions);
  for (const { day, target, weeks, exercises } of SESSIONS.flat()) {
    add(day, target, weeks === "semua minggu" ? "Setiap minggu" : `Hanya ${weeks}`, ...exercises.map(({ unit }) => unit));
  }
  for (const date of dateRange(PLAN_START, addDays(PLAN_START, 27))) {
    add(dayName(date));
    const guide = guideFor(planFor(date)!);
    for (const { name, dose, how } of guide ? [...guide.warmup, ...guide.cooldown] : []) {
      add(name, how, `{n} ${dose.replace(/^\S+ /, "")}`, ...clipsFor(name).map(({ angle }) => angle));
    }
  }
  for (const { name, focus } of PHASES) add(name, focus);
  add(...mealNames(false), ...mealNames(true), ...Object.values(ITEM_LABEL), ...Object.values(WORK_LABEL), ...Object.values(VERDICT), ...TESTS.map(({ label }) => label), ...MONTH_NAMES);

  assert.deepEqual([...texts].filter((text) => !(text in EN)), []);
});

test("isian di dalam terjemahan sama dengan teks aslinya", () => {
  const slots = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort();
  for (const [source, translated] of Object.entries(EN)) {
    for (const form of translated.split("|")) assert.deepEqual(slots(form), slots(source), source);
  }
});

test("menu bahasa Inggris hanya memakai teks yang sudah diterjemahkan", () => {
  for (let seed = 0; seed < 120; seed++) {
    const missing = new Set<string>();
    const strict = Object.assign((text: string, values?: Record<string, string | number>) => {
      if (!(text in EN)) missing.add(text);
      return en(text, values);
    }, { lang: "en" as const });
    mealPlan([2000, 100, 270, 60, 30, 2.5], seed, strict, seed % 2 === 1, 2 + (seed % 4));
    assert.deepEqual([...missing], []);
  }
});

test("angka, jumlah, dan tanggal mengikuti bahasa", () => {
  assert.equal(decimal(2.5, ID), "2,5");
  assert.equal(decimal(2.5, en), "2.5");
  assert.deepEqual([60.25, 60.5, 60, 0.35].map((kg) => weightText(kg, ID)), ["60,25", "60,5", "60,0", "0,35"]);
  assert.equal(en("Mulai {n} hari lagi", { n: 1 }), "Starts in 1 day");
  assert.equal(en("Mulai {n} hari lagi", { n: 3 }), "Starts in 3 days");
  assert.equal(doseText("20–30 detik per sisi", ID), "20–30 detik per sisi");
  assert.equal(doseText("20–30 detik per sisi", en), "20–30 seconds per side");
  assert.equal(fullDate("2027-01-04"), "Senin, 4 Januari 2027");
  assert.equal(fullDate("2027-01-04", en), "Monday, 4 January 2027");
});
