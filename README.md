# Workout Tracker 2027

Web pribadi untuk mencatat olahraga harian sepanjang 2027.

## Fitur

- **Hari ini**: centang otot target, kardio, dan intake sesuai jadwal hari itu, plus catatan singkat.
- **Kunci otomatis**: mulai 1 Januari 2027, dan hanya hari ini yang bisa diisi. Lewat pukul 00.00 WIB, hari itu terkunci. Yang belum dicentang dihitung bolong.
- **Target intake**: kalori, protein, karbo, lemak, serat, dan air untuk hari itu, lengkap dengan menu 2 sampai 5 kali makan yang lauknya bisa ditukar. Tiap makan bisa dicentang atau diisi manual (kalori, protein, karbo, lemak, serat, air), dan intake tercentang sendiri kalau targetnya tercapai. Kalau masih kurang, ada saran makanan tambahannya, sesudah menghitung makan yang masih tersisa.
- **Saran kalori**: setelah tiga kali timbang mingguan, web menyarankan tetap, tambah, atau kurangi 150 kkal. Target baru berubah kalau disetujui, dan hari yang sudah lewat tidak ikut berubah.
- **Mode makan**: mode puasa memindahkan menu ke sahur sampai malam, dan mode naik bertahap memulai target 300 kkal lebih rendah lalu penuh di hari ke-9.
- **Panduan bergambar**: pemanasan, semua gerakan beserta set dan jumlahnya, dan pendinginan. Setiap gerakan bergerak dan terlihat dari dua sudut.
- **Mulai workout**: mode terpandu dengan timer set dan istirahat. Set berikutnya baru jalan setelah tombol mulai ditekan.
- **Rencana**: jadwal minggu ini dan progres empat fase, dari Fondasi sampai Naik level. Setiap fase bisa dibuka untuk melihat jadwal, set, dan gambar gerakannya.
- **Progres**: grafik mingguan dan bulanan, kalender setahun, streak, dan persentase. Tab **Intake** membandingkan makan hari ini dengan kemarin dan rata-rata 7 hari, lengkap dengan grafik harian, keteraturan makan, dan saran pola makan.
- **Timbang tiap Minggu**: di hari Minggu, web meminta berat badan dulu lewat popup sebelum bisa dipakai. Minggu yang terlewat tidak bisa diisi belakangan.
- **Tes awal siklus**: setiap 4 minggu laman tes push-up, squat, dan plank terbuka sendiri. Senin sampai Sabtu bisa dilewati, dan di hari Minggu harus diisi dulu. Hasilnya dibandingkan dengan tes sebelumnya, lengkap dengan saran dari catatan latihan, makan, dan berat badan.
- **Badan**: grafik berat, saran kalori, panduan menimbang, dan hasil semua tes.
- **Panduan**: tips bulking dan cutting.
- **Notifikasi**: pengingat masuk ke HP walaupun aplikasinya tertutup, sesuai jadwal makan, dan untuk latihan, timbang, serta tes diulang pagi, siang, sore, dan malam sampai dikerjakan. Yang sudah dicatat tidak diingatkan. Nyalakan di menu **Notifikasi**.
- **Lainnya**: login dengan password, tombol ikon untuk mode terang atau gelap, pilihan bahasa Indonesia atau Inggris, sidebar menu dan tab di bawah layar, tampilan HP dan desktop, bisa dipasang di HP, dan unduh data CSV.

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
2. Tambahkan environment variable `APP_PASSWORD`, minimal 8 angka, tanpa huruf.
3. Klik Deploy.
4. Buka tab **Storage** di project, buat database **Neon** dengan paket Free di region Singapore, lalu sambungkan ke project. `DATABASE_URL` terisi otomatis.
5. Buka tab **Deployments**, lalu **Redeploy** supaya `DATABASE_URL` terbaca.

Tabel database dibuat sendiri saat web pertama kali dibuka.

Target intake dan perkiraan berat tidak ada di repo ini. Masukkan sekali lewat halaman **Badan**, bagian **Data plan**. Datanya hanya tersimpan di database.

Takaran makanan memakai tabel Pedoman Gizi Seimbang ([Permenkes No. 41 Tahun 2014](https://peraturan.go.id/files/bn1110-2014.pdf)), kecuali serat dan ukuran piring yang berupa perkiraan.

Notifikasi dikirim oleh [Vercel Schedules](https://vercel.com/docs/schedules) dari `vercel.json`, 15 menit lebih awal karena paket Hobby bisa telat sampai 15 menit. Kunci pengirimnya dibuat sendiri dan disimpan di database. Kalau jam di `lib/reminders.ts` atau `lib/meals.ts` diubah, jadwal di `vercel.json` harus ikut diubah, dan `npm test` gagal kalau belum sama.

Untuk memasang di HP, buka webnya lalu pilih "Tambahkan ke layar utama" di menu browser.

## Jalankan di komputer

Butuh Node.js 22.18 atau lebih baru dan Postgres.

```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL dan APP_PASSWORD
npm run dev
```

Untuk mencoba tanggal lain, isi `TRACKER_NOW`, misalnya `TRACKER_NOW=2027-01-08T20:00:00+07:00 npm run dev`. Pengaturan ini diabaikan di production.

Teks di kode ditulis dalam bahasa Indonesia. Terjemahan Inggrisnya ada di `lib/en.ts`, dan `npm test` gagal kalau ada yang belum diterjemahkan.

```bash
npm test
npm run lint
npm run build
```
