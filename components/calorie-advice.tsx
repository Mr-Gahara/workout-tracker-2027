import { DietButton } from "@/components/diet-button";
import { Rich } from "@/components/lang";
import { mealNames, type Advice } from "@/lib/diet";
import { decimal, type Translate } from "@/lib/i18n";
import { formatDate } from "@/lib/plan";

type Props = { advice: Advice; /** Selisih dari plan yang sedang berlaku. */ now: number; fasting: boolean; /** Sarannya sudah dibiarkan sampai timbangan berikutnya. */ ignored?: boolean; t: Translate };

/** Saran dari timbangan. Target baru berubah setelah tombolnya ditekan. */
export function CalorieAdvice({ advice, now, fasting, ignored = false, t }: Props) {
  const rate = "rate" in advice ? decimal(Math.abs(advice.rate).toFixed(1), t) : "";
  const change = advice.kind === "tambah" || advice.kind === "kurangi";
  return (
    <div className="card section">
      {advice.kind === "belum" && (
        <p>{t("Belum ada saran. Butuh 3 kali timbang mingguan dengan target yang sama, supaya tidak tertipu naik turun harian.")}</p>
      )}
      {advice.kind === "bertahap" && (
        <p>{t("Mode naik bertahap sedang jalan. Saran muncul lagi sesudah targetnya penuh pada {date} dan ada 3 kali timbang.", { date: formatDate(advice.date, t) })}</p>
      )}
      {advice.kind === "pas" && (
        <p><Rich text={t("**Sudah pas, lanjutkan.** Beratmu naik {rate} kg per minggu. Yang dicari 0,1–0,3 kg, supaya lemak tidak ikut banyak.", { rate })} /></p>
      )}
      {advice.kind === "lambat" && (
        <p><Rich text={t("**Tunggu timbangan berikutnya.** Kenaikannya belum jelas, dan satu angka belum cukup untuk mengubah target.")} /></p>
      )}
      {advice.kind === "cepat" && (
        <p><Rich text={t("**Naiknya agak cepat, {rate} kg per minggu.** Target belum perlu diubah. Lihat dulu timbangan berikutnya.", { rate })} /></p>
      )}
      {advice.kind === "rutinkan" && (
        <>
          <p>
            <Rich text={t("**Rutinkan makan dulu, targetnya jangan ditambah.** Berat belum naik, tapi target makan baru tercapai {done} dari {total} hari.", { done: advice.done, total: advice.total })} />
          </p>
          {advice.meal !== null && <p>{t("Yang paling sering terlewat: {meal}.", { meal: t(mealNames(fasting)[advice.meal]).toLowerCase() })}</p>}
        </>
      )}
      {advice.kind === "tambah" && (
        <p><Rich text={t("**Tambah 150 kkal per hari.** Makanmu sudah rutin, tapi berat belum cukup naik dalam 2 minggu.")} /></p>
      )}
      {advice.kind === "kurangi" && (
        <p><Rich text={t("**Kurangi 150 kkal per hari.** Berat naik lebih dari 0,5 kg per minggu selama 3 minggu, jadi lemaknya bisa ikut banyak.")} /></p>
      )}
      {(advice.kind === "dokter" || (advice.kind === "tambah" && advice.doctor)) && (
        <p>{t("Berat tetap tidak naik atau malah turun walau makan sudah cukup sebaiknya diperiksakan ke dokter.")}</p>
      )}
      {change && (
        <>
          <p className="small muted">{t("Diambil dari karbo, protein tetap. Menu makan ikut menyesuaikan mulai hari ini.")}</p>
          <div className="pair">
            <DietButton change="terapkan">{t("Terapkan")}</DietButton>
            {!ignored && <DietButton change="biarkan" plain>{t("Biarkan")}</DietButton>}
          </div>
          {ignored && <p className="small muted">{t("Dibiarkan sampai timbangan berikutnya. Masih bisa diterapkan kapan saja.")}</p>}
        </>
      )}
      {now !== 0 && advice.kind !== "bertahap" && (
        <p className="small muted">{t(now > 0 ? "Target sekarang {kcal} kkal di atas plan." : "Target sekarang {kcal} kkal di bawah plan.", { kcal: Math.abs(now) })}</p>
      )}
    </div>
  );
}
