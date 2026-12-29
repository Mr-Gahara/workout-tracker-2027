"use client";

export default function ErrorPage() {
  return (
    <main className="page">
      <h1>Data belum bisa dibuka</h1>
      <p>Sambungan ke database gagal. Kalau baru dipasang, pastikan DATABASE_URL sudah terisi di Vercel.</p>
      <button className="button" onClick={() => window.location.reload()}>Coba lagi</button>
    </main>
  );
}
