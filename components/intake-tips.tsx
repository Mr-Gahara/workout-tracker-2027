import { mealNames } from "@/lib/diet";
import type { Translate } from "@/lib/i18n";
import type { Extra, TodayAdvice } from "@/lib/intake";

export function ExtraFood({ extra: { eggs, rice }, t }: { extra: Extra; t: Translate }) {
  return (
    <ul className="steps">
      {eggs > 0 && <li>{t("{n} butir telur atau {n} potong ayam", { n: eggs })}</li>}
      {rice > 0 && <li>{t("{g} g nasi, 1 piring sekitar 200 g", { g: rice })}</li>}
    </ul>
  );
}

/** "300 kkal dan protein 20 g", atau salah satunya saja. */
export const gapText = ({ kcal, protein }: { kcal: number; protein: number }, t: Translate) =>
  [kcal > 0 && t("{kcal} kkal", { kcal: Math.round(kcal / 10) * 10 }), protein > 0 && t("protein {protein} g", { protein })].filter(Boolean).join(t(" dan "));

/** Yang perlu dimakan hari ini supaya targetnya terpenuhi. */
export function IntakeTips({ advice, fasting, t }: { advice: TodayAdvice; fasting: boolean; t: Translate }) {
  if (advice.kind === "cukup") return null;
  const left = "left" in advice ? advice.left.map((slot) => t(mealNames(fasting)[slot]).toLowerCase()).join(", ") : "";
  return (
    <div className="card section">
      <h3>{t("Yang perlu dilakukan")}</h3>
      {advice.kind === "lanjut" && <p>{t("Lanjutkan sesuai menu: {names}. Sesudah itu targetnya terpenuhi, tidak perlu tambahan.", { names: left })}</p>}
      {advice.kind === "lebih" && (
        <p>{t("Sudah {kcal} kkal di atas target. Kalau masih makan lagi, pilih porsi kecil dengan lauk dan sayur. Besok tetap makan seperti biasa, jangan dikurangi.", { kcal: advice.kcal })}</p>
      )}
      {advice.kind === "tambah" && (
        <>
          <p>
            {left
              ? t("Walau {names} sesuai menu, masih kurang sekitar {gap}. Tambahkan:", { names: left, gap: gapText(advice, t) })
              : t("Semua makan sudah dicatat, tapi masih kurang {gap}. Kalau masih sanggup, tambahkan:", { gap: gapText(advice, t) })}
          </p>
          <ExtraFood extra={advice.extra} t={t} />
          {advice.extra.large && <p>{t("Kurangnya cukup banyak, jadi tidak perlu dikejar semua hari ini.")}</p>}
          <p className="small muted">
            {fasting && `${t("Makannya antara berbuka dan sahur.")} `}
            {t("Kalau sudah malam atau kenyang, dahulukan proteinnya saja. Besok kembali ke porsi biasa, tidak perlu dibalas.")}
          </p>
        </>
      )}
    </div>
  );
}
