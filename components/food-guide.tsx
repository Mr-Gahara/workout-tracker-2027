"use client";

import { useT } from "@/components/lang";
import { equivalents } from "@/lib/food";
import type { Target } from "@/lib/input";

export function FoodGuide({ target }: { target: Target }) {
  const t = useT();
  return (
    <details>
      <summary>{t("Target ini setara berapa nasi, ayam, telur, atau tempe?")}</summary>
      <p className="muted">{t("Ini jumlahnya kalau dipenuhi dari satu makanan saja. Pilih salah satu, bukan semuanya.")}</p>
      <ul className="foods">
        {equivalents(target, t).map(({ label, amount, equals, note }) => (
          <li key={label}>
            <p><strong>{label} {amount}</strong></p>
            <p>= {equals.join(t(", atau "))}</p>
            <p className="small muted">{note}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
