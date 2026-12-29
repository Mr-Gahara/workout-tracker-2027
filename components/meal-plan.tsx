"use client";

import { useState } from "react";
import { Rich, useT } from "@/components/lang";
import { mealPlan } from "@/lib/meals";
import type { Target } from "@/lib/input";

const round = (value: number) => Math.round(value / 10) * 10;

export function MealPlan({ target, seed }: { target: Target; seed: number }) {
  const t = useT();
  const [shift, setShift] = useState(0);
  const plan = mealPlan(target, seed + shift, t);
  const glasses = Math.round(target[5] / 0.25);
  return (
    <>
      <h3>{t("Menu makan hari ini")}</h3>
      <p className="muted">{t("Lima kali makan yang sudah dihitung supaya mendekati target. Lauknya boleh ditukar.")}</p>
      <ol className="meals">
        {plan.meals.map(({ name, time, items, kcal, protein }, i) => (
          <li key={name} className="card">
            <div className="meal-head">
              <strong>{t("Makan {i}: {name}", { i: i + 1, name: name.toLowerCase() })}</strong>
              <span className="small muted">{t("sekitar {time}", { time })}</span>
            </div>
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
          </li>
        ))}
      </ol>
      <button type="button" className="button plain" onClick={() => setShift(shift + 1)}>{t("Ganti menu lain")}</button>
      <p>
        <Rich
          text={t("Total sehari sekitar **{kcal} kkal**, protein {protein} g, karbo {carbs} g, lemak {fat} g. Minum {glasses} gelas air sepanjang hari.", {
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
