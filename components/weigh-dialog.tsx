"use client";

import { Dialog } from "@/components/dialog";
import { useT } from "@/components/lang";
import { WeighForm, WeighSteps } from "@/components/weigh-form";
import { fullDate } from "@/lib/plan";

export function WeighDialog({ date }: { date: string }) {
  const t = useT();
  return (
    <Dialog title={t("Timbang badan, {date}", { date: fullDate(date, t) })}>
      <p>{t("Isi berat badanmu dulu sebelum mulai. Halaman lain terbuka setelah ini tersimpan.")}</p>
      <WeighForm date={date} />
      <h3>{t("Cara menimbang")}</h3>
      <WeighSteps />
    </Dialog>
  );
}
