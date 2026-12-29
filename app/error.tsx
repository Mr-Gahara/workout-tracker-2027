"use client";

import { useT } from "@/components/lang";

export default function ErrorPage() {
  const t = useT();
  return (
    <main className="page">
      <h1>{t("Data belum bisa dibuka")}</h1>
      <p>{t("Sambungan ke database gagal. Kalau baru dipasang, pastikan DATABASE_URL sudah terisi di Vercel.")}</p>
      <button className="button" onClick={() => window.location.reload()}>{t("Coba lagi")}</button>
    </main>
  );
}
