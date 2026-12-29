"use client";

import { useState } from "react";
import { toggleMeal } from "@/app/actions";
import { CheckButton, useChecks } from "@/components/checklist";
import { Rich, useT } from "@/components/lang";
import { MealEntry } from "@/components/meal-entry";
import { decimal } from "@/lib/i18n";
import { hasFood, mealPlan } from "@/lib/meals";
import { NUTRIENTS, type Target } from "@/lib/input";

const round = (value: number) => Math.round(value / 10) * 10;

type Props = { date: string; target: Target; seed: number; fasting: boolean; count: number; eaten: number[]; entries: Record<number, number[]> };

export function MealPlan({ date, target, seed, fasting, count, eaten, entries }: Props) {
  const t = useT();
  const [shift, setShift] = useState(0);
  const plan = mealPlan(target, seed + shift, t, fasting, count);
  const { shown, toggle, error } = useChecks(eaten, (slot, on) => toggleMeal(date, slot, on));
  const glasses = Math.round(target[5] / 0.25);
  return (
    <>
      <h3>{t("Menu makan hari ini")}</h3>
      <p className="muted">{t("{n} kali makan yang sudah dihitung supaya mendekati target. Lauknya boleh ditukar. Centang tiap selesai makan, atau isi sendiri angkanya.", { n: count })}</p>
      <ol className="meals">
        {plan.meals.map(({ slot, name, time, items, kcal, protein }, i) => (
          <li key={slot} className="card">
            <CheckButton
              on={shown.includes(slot)}
              title={t("Makan {i}: {name}", { i: i + 1, name: name.toLowerCase() })}
              hint={t("sekitar {time}", { time })}
              onClick={() => toggle(slot)}
            />
            {!hasFood(entries[slot]) && <>
            <ul>
              {items.map(({ group, food, amount, swap }) => (
                <li key={group}>
                  <span className="small muted">{group}</span>
                  <span>
                    {food}{amount && <strong>, {amount}</strong>}
                    {swap && <span className="swap small muted">{t("Bisa diganti {food}", { food: swap })}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="small muted">{t("Sekitar {kcal} kkal, protein {protein} g", { kcal: round(kcal), protein: Math.round(protein) })}</p>
            </>}
            {entries[slot] && (
              <p>
                <strong>{t("Isianmu:")}</strong>{" "}
                {NUTRIENTS.flatMap(({ label, unit }, i) => (entries[slot][i] ? [`${t(label).toLowerCase()} ${decimal(entries[slot][i], t)} ${t(unit)}`] : [])).join(", ")}
              </p>
            )}
            <MealEntry key={entries[slot]?.join()} date={date} slot={slot} entry={entries[slot]} />
          </li>
        ))}
      </ol>
      <p role="status" className="error" hidden={!error}>{error}</p>
      <button type="button" className="button plain" onClick={() => setShift(shift + 1)}>{t("Ganti menu lain")}</button>
      <p>
        <Rich
          text={t(fasting
            ? "Total sehari sekitar **{kcal} kkal**, protein {protein} g, karbo {carbs} g, lemak {fat} g. Minum {glasses} gelas air antara berbuka dan sahur."
            : "Total sehari sekitar **{kcal} kkal**, protein {protein} g, karbo {carbs} g, lemak {fat} g. Minum {glasses} gelas air sepanjang hari.", {
            kcal: round(plan.kcal), protein: Math.round(plan.protein), carbs: Math.round(plan.carbs), fat: Math.round(plan.fat), glasses,
          })}
        />
      </p>
      <p className="small muted">
        {t("Jamnya boleh digeser. Serat menu ini diperkirakan baru 20–25 g, jadi tambah sayur atau buah kalau masih sanggup. Meleset 100 kkal atau 10 g protein tidak masalah. Takaran dari Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014), kecuali ukuran piring dan serat yang berupa perkiraan.")}
      </p>
    </>
  );
}
