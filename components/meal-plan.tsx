"use client";

import { useState } from "react";
import { mealPlan } from "@/lib/meals";
import type { Target } from "@/lib/input";

const round = (value: number) => Math.round(value / 10) * 10;

export function MealPlan({ target, seed }: { target: Target; seed: number }) {
  const [shift, setShift] = useState(0);
  const plan = mealPlan(target, seed + shift);
  const glasses = Math.round(target[5] / 0.25);
  return (
    <>
      <h3>Menu makan hari ini</h3>
      <p className="muted">Lima kali makan yang sudah dihitung supaya mendekati target. Lauknya boleh ditukar.</p>
      <ol className="meals">
        {plan.meals.map(({ name, time, items, kcal, protein }, i) => (
          <li key={name} className="card">
            <div className="meal-head">
              <strong>Makan {i + 1}: {name.toLowerCase()}</strong>
              <span className="small muted">sekitar {time}</span>
            </div>
            <ul>
              {items.map(({ group, food, amount, swap }) => (
                <li key={group}>
                  <span className="small muted">{group}</span>
                  <span>
                    {food}{amount && <strong>, {amount}</strong>}
                    {swap && <span className="swap small muted">Bisa diganti {swap}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="small muted">Sekitar {round(kcal)} kkal, protein {Math.round(protein)} g</p>
          </li>
        ))}
      </ol>
      <button type="button" className="button plain" onClick={() => setShift(shift + 1)}>Ganti menu lain</button>
      <p>
        Total sehari sekitar <strong>{round(plan.kcal)} kkal</strong>, protein {Math.round(plan.protein)} g,
        karbo {Math.round(plan.carbs)} g, lemak {Math.round(plan.fat)} g. Minum {glasses} gelas air sepanjang hari.
      </p>
      <p className="small muted">
        Jamnya boleh digeser. Serat menu ini diperkirakan baru 20–25 g, jadi tambah sayur atau buah kalau masih sanggup.
        Meleset 100 kkal atau 10 g protein tidak masalah. Takaran dari Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014),
        kecuali ukuran piring dan serat yang berupa perkiraan.
      </p>
    </>
  );
}
