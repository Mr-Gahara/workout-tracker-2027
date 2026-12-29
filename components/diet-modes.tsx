import { DietButton } from "@/components/diet-button";
import type { Translate } from "@/lib/i18n";
import { formatDate } from "@/lib/plan";

type Props = { fasting: boolean; /** Tanggal target penuh kalau sedang naik bertahap. */ rampEnd: string | null; t: Translate };

export function DietModes({ fasting, rampEnd, t }: Props) {
  return (
    <div className="modes">
      <div>
        <h3>{t("Mode puasa")}</h3>
        <p className="small muted">
          {t(fasting
            ? "Aktif. Menu pindah ke sahur sampai sebelum tidur. Matikan di hari kamu tidak puasa."
            : "Menu makan pindah ke sahur, berbuka, dan malam. Nyalakan di hari kamu puasa.")}
        </p>
        <DietButton change={fasting ? "puasa-selesai" : "puasa"} plain>{t(fasting ? "Matikan mode puasa" : "Nyalakan mode puasa")}</DietButton>
      </div>
      <div>
        <h3>{t("Mode naik bertahap")}</h3>
        <p className="small muted">
          {rampEnd
            ? t("Aktif. Targetnya penuh mulai {date}.", { date: formatDate(rampEnd, t) })
            : t("Untuk yang belum biasa makan banyak. Target mulai 300 kkal lebih rendah, naik 150 kkal tiap 4 hari, dan penuh di hari ke-9.")}
        </p>
        <DietButton change={rampEnd ? "bertahap-selesai" : "bertahap"} plain>{t(rampEnd ? "Langsung ke target penuh" : "Nyalakan naik bertahap")}</DietButton>
      </div>
    </div>
  );
}
