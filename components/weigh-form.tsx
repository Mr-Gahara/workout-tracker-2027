"use client";

import { saveWeight } from "@/app/actions";
import { useT } from "@/components/lang";
import { SaveForm } from "@/components/save-form";
import { decimal } from "@/lib/i18n";

export function WeighForm({ date, kg }: { date: string; kg?: number }) {
  const t = useT();
  return (
    <SaveForm action={saveWeight.bind(null, date)} button={t("Simpan berat")}>
      <label className="field">
        {t("Berat badan (kg)")}
        <input
          name="kg"
          inputMode="decimal"
          placeholder={t("contoh: 60,5")}
          autoComplete="off"
          required
          defaultValue={kg === undefined ? "" : decimal(kg, t)}
        />
      </label>
    </SaveForm>
  );
}

export function WeighSteps({ fasting = false }: { fasting?: boolean }) {
  const t = useT();
  return (
    <ol className="steps">
      <li>{t(fasting ? "Selama puasa, timbang setelah bangun dan buang air, sebelum sahur." : "Timbang pagi setelah bangun dan buang air, sebelum makan, minum, atau latihan.")}</li>
      <li>{t("Taruh timbangan di lantai keras dan rata, bukan di karpet. Pastikan angkanya 0 sebelum dinaiki.")}</li>
      <li>{t("Lepas sepatu, kosongkan kantong, dan pakai baju tipis yang sama setiap kali.")}</li>
      <li>{t("Berdiri tegak dan diam, berat terbagi rata di dua kaki, sampai angkanya berhenti.")}</li>
      <li>{t("Turun, lalu timbang sekali lagi. Kalau angkanya beda jauh, pindahkan timbangan ke tempat yang lebih rata.")}</li>
      <li>{t("Selalu pakai timbangan yang sama.")}</li>
    </ol>
  );
}
