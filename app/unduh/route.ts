import { isLoggedIn } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getDiet, getEntries, getMeals, getNotes, getTests, getWeights } from "@/lib/db";
import { caloriesAt, isFasting, mealNames, slotsAt } from "@/lib/diet";
import { NUTRIENTS } from "@/lib/input";
import { END, ITEM_LABEL, START, dateRange, planFor, todayWib } from "@/lib/plan";
import { getT } from "@/lib/preferences";

function cell(value: string | number) {
  let text = String(value);
  // Teks berawalan tanda ini bisa dianggap rumus oleh Excel.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function GET() {
  const t = await getT();
  if (!(await isLoggedIn())) return new Response(t("Harus masuk dulu."), { status: 401 });
  const today = todayWib(now());
  const [checks, notes, weights, tests, meals, diet, entries] = await Promise.all([
    getChecks(), getNotes(), getWeights(), getTests(), getMeals(), getDiet(), getEntries(),
  ]);

  const rows: (string | number)[][] = [[t("tanggal"), t("jenis"), t("nama"), t("nilai")]];
  for (const date of dateRange(START, today < END ? today : END)) {
    for (const item of planFor(date)!.items) {
      rows.push([date, t("centang"), t(ITEM_LABEL[item]), t(checks[date]?.includes(item) ? "sudah" : "belum")]);
    }
    if (meals[date]) {
      for (const slot of slotsAt(diet, date)) {
        const name = t(mealNames(isFasting(diet, date))[slot]);
        rows.push([date, t("makan"), name, t(meals[date].includes(slot) ? "sudah" : "belum")]);
        entries[date]?.[slot]?.forEach((value, i) => rows.push([date, name, `${t(NUTRIENTS[i].label)} (${t(NUTRIENTS[i].unit)})`, value]));
      }
    }
    if (caloriesAt(diet, date) !== 0) rows.push([date, t("target"), t("Selisih kalori dari plan"), caloriesAt(diet, date)]);
    if (notes[date]) rows.push([date, t("catatan"), t("Catatan"), notes[date]]);
  }
  for (const { date, kg } of weights) rows.push([date, t("berat"), t("Berat badan (kg)"), kg]);
  for (const { cycle, ...test } of tests) {
    for (const [name, value] of Object.entries(test)) {
      if (value !== null) rows.push([t("siklus {cycle}", { cycle }), t("tes"), name, value]);
    }
  }

  // BOM supaya Excel membaca huruf dengan benar.
  const csv = "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="workout-2027-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
