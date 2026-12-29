# Workout Tracker 2027

Web pribadi untuk mencatat olahraga harian sepanjang 2027.

## Fitur

- **Hari ini**: centang otot target, calisthenics, kardio, dan intake sesuai jadwal hari itu, plus catatan singkat.
- **Kunci otomatis**: mulai 1 Januari 2027, dan hanya hari ini yang bisa diisi. Lewat pukul 00.00 WIB, hari itu terkunci. Yang belum dicentang dihitung bolong.
- **Target intake**: kalori, protein, karbo, lemak, serat, dan air untuk hari itu.
- **Pemanasan dan pendinginan**: panduan singkat sesuai otot target hari itu.
- **Rencana**: jadwal minggu ini dan progres empat fase, dari Fondasi sampai Naik level.
- **Progres**: kalender setahun, streak, dan persentase.
- **Badan**: berat mingguan dengan grafik, panduan menimbang, dan tes awal siklus.
- **Lainnya**: login dengan password, mode gelap, bisa dipasang di HP, dan unduh data CSV.

## Jadwal

| Hari | Minggu 1 dan 3 | Minggu 2 dan 4 |
| --- | --- | --- |
| Senin | Lengan, kardio | Lengan, kardio |
| Selasa | Dada | Dada |
| Rabu | Kaki | Kaki |
| Kamis | Rest | Rest |
| Jumat | Punggung, bahu, core, kardio | Punggung, kardio |
| Sabtu | Rest | Bahu, core, kardio |
| Minggu | Rest | Rest |

Siklus 1 mulai 4 Januari 2027. Tanggal 1-3 Januari dan semua rest day hanya mencatat intake. Jadwalnya ada di `lib/plan.ts`.

## Pasang di Vercel (gratis)

1. Di [vercel.com/new](https://vercel.com/new), impor repo ini dengan paket Hobby.
2. Tambahkan environment variable `APP_PASSWORD`, minimal 12 karakter. Buat yang acak dan jangan dipakai di tempat lain.
3. Klik Deploy.
4. Buka tab **Storage** di project, buat database **Neon** dengan paket Free di region Singapore, lalu sambungkan ke project. `DATABASE_URL` terisi otomatis.
5. Buka tab **Deployments**, lalu **Redeploy** supaya `DATABASE_URL` terbaca.

Tabel database dibuat sendiri saat web pertama kali dibuka.

Target intake dan perkiraan berat tidak ada di repo ini. Masukkan sekali lewat halaman **Badan**, bagian **Data plan**. Datanya hanya tersimpan di database.

Untuk memasang di HP, buka webnya lalu pilih "Tambahkan ke layar utama" di menu browser.

## Jalankan di komputer

Butuh Node.js 22.18 atau lebih baru dan Postgres.

```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL dan APP_PASSWORD
npm run dev
```

Untuk mencoba tanggal lain, isi `TRACKER_NOW`, misalnya `TRACKER_NOW=2027-01-08T20:00:00+07:00 npm run dev`. Pengaturan ini diabaikan di production.

```bash
npm test
npm run lint
npm run build
```
