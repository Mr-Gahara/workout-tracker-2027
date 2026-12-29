"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/components/lang";
import { Settings } from "@/components/settings";
import { WeighForm, WeighSteps } from "@/components/weigh-form";
import { fullDate } from "@/lib/plan";

/** Sengaja tidak bisa ditutup. Hilang sendiri setelah berat tersimpan. */
export function WeighDialog({ date, fasting }: { date: string; fasting: boolean }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    // Beberapa browser tetap menutup dialog kalau Esc atau tombol kembali ditekan dua kali.
    const reopen = () => dialog.isConnected && !dialog.open && dialog.showModal();
    const block = (event: Event) => event.preventDefault();
    dialog.addEventListener("cancel", block);
    dialog.addEventListener("close", reopen);
    return () => {
      dialog.removeEventListener("cancel", block);
      dialog.removeEventListener("close", reopen);
      dialog.close();
    };
  }, []);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="judul-timbang">
      <div className="section">
        <Settings />
        <h2 id="judul-timbang">{t("Timbang badan, {date}", { date: fullDate(date, t) })}</h2>
        <p>{t("Isi berat badanmu dulu sebelum mulai. Halaman lain terbuka setelah ini tersimpan.")}</p>
        <WeighForm date={date} />
        <h3>{t("Cara menimbang")}</h3>
        <WeighSteps fasting={fasting} />
      </div>
    </dialog>
  );
}
