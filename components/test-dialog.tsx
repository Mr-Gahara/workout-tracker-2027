"use client";

import { useState } from "react";
import { Dialog } from "@/components/dialog";
import { useT } from "@/components/lang";
import { TestForm, TestSteps } from "@/components/test-form";

/** Bisa ditunda sampai Sabtu. Di hari Minggu harus diisi dulu. */
export function TestDialog({ cycle, mustFill }: { cycle: number; mustFill: boolean }) {
  const t = useT();
  const [later, setLater] = useState(false);
  if (later) return null;
  const close = () => setLater(true);
  return (
    <Dialog title={t("Tes awal siklus {cycle}", { cycle })} onClose={mustFill ? undefined : close}>
      <p>
        {t(mustFill
          ? "Hari ini batas terakhir tesnya. Halaman lain terbuka setelah hasilnya tersimpan."
          : "Lakukan sekitar 15 menit untuk melihat apakah kamu makin kuat. Paling lambat diisi hari Minggu minggu ini.")}
      </p>
      {!mustFill && <button type="button" className="button plain" onClick={close}>{t("Nanti dulu")}</button>}
      <h3>{t("Cara melakukannya")}</h3>
      <TestSteps />
      <h3>{t("Isi hasilnya")}</h3>
      <TestForm cycle={cycle} popup />
    </Dialog>
  );
}
