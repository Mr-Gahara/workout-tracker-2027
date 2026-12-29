"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page">
      <h1>Data belum bisa dibuka</h1>
      <p>Sambungan ke database gagal. Kalau baru dipasang, pastikan DATABASE_URL sudah terisi di Vercel.</p>
      <button className="button" onClick={reset}>Coba lagi</button>
    </main>
  );
}
