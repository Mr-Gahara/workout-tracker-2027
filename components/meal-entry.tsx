"use client";

import { useState, useTransition } from "react";
import { changeMealCount, deleteMeal, saveMeal, type Result } from "@/app/actions";
import { useT } from "@/components/lang";
import { SaveForm } from "@/components/save-form";
import { MEAL_COUNTS } from "@/lib/diet";
import { decimal } from "@/lib/i18n";
import { NUTRIENTS } from "@/lib/input";

/** Menjalankan satu perubahan dari tombol, dengan pesan kalau gagal. */
function useAction() {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const run = (action: () => Promise<Result>) => startTransition(async () => {
    try {
      const result = await action();
      setError(result.ok ? "" : result.message);
    } catch {
      setError(t("Gagal tersimpan. Cek internet, lalu coba lagi."));
    }
  });
  return { pending, run, error };
}

export function MealCount({ count }: { count: number }) {
  const t = useT();
  const { pending, run, error } = useAction();
  return (
    <div className="section">
      <h3 id="jumlah-makan">{t("Berapa kali makan sehari?")}</h3>
      <div className="segments four" role="group" aria-labelledby="jumlah-makan">
        {MEAL_COUNTS.map((value) => (
          <button key={value} type="button" aria-pressed={value === count} disabled={pending} onClick={() => run(() => changeMealCount(value))}>
            {t("{n} kali", { n: value })}
          </button>
        ))}
      </div>
      <p className="small muted">{t("Targetnya tetap sama, hanya dibagi ke jumlah makan ini. Naikkan pelan-pelan kalau sudah terbiasa.")}</p>
      {error && <p role="status" className="error">{error}</p>}
    </div>
  );
}

type Props = { date: string; slot: number; entry?: number[] };

/** Isian manual satu kali makan. */
export function MealEntry({ date, slot, entry }: Props) {
  const t = useT();
  const { pending, run, error } = useAction();
  return (
    <details className="entry">
      <summary>{t(entry ? "Ubah isian" : "Isi manual")}</summary>
      <SaveForm action={saveMeal.bind(null, date, slot)} button={t("Simpan isian")}>
        <div className="fields">
          {NUTRIENTS.map(({ name, label, unit }, i) => (
            <label className="field" key={name}>
              <span>{t(label)} ({t(unit)})</span>
              <input name={name} inputMode="decimal" autoComplete="off" defaultValue={entry ? decimal(entry[i], t) : ""} />
            </label>
          ))}
        </div>
        <p className="small muted">{t("Isi yang kamu tahu saja. Yang kosong dihitung 0, kecuali kalori, yang dihitung dari protein, karbo, dan lemak. Kalau cuma mengisi serat atau air, makanannya tetap mengikuti menu.")}</p>
      </SaveForm>
      {entry && (
        <button type="button" className="button plain" disabled={pending} onClick={() => run(() => deleteMeal(date, slot))}>
          {t("Hapus isian")}
        </button>
      )}
      {error && <p role="status" className="error">{error}</p>}
    </details>
  );
}
