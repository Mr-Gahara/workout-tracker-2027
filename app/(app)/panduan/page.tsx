import type { Metadata } from "next";
import Link from "next/link";
import { Rich } from "@/components/lang";
import { Tabs } from "@/components/tabs";
import { requireLogin } from "@/lib/auth";
import { getT } from "@/lib/preferences";
import { openTestFirst } from "@/lib/test-week";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Panduan") };
}

export default async function GuidePage() {
  await requireLogin();
  await openTestFirst();
  const t = await getT();
  const list = (...items: string[]) => (
    <ul className="steps">{items.map((item) => <li key={item}><Rich text={item} /></li>)}</ul>
  );

  return (
    <>
      <header className="section">
        <h1>{t("Panduan")}</h1>
        <p>{t("Plan ini mengejar berat yang naik jadi otot, core dan kaki yang kuat, gerakan dasar dengan form rapi, dan perut sixpack.")}</p>
      </header>

      <Tabs tabs={[
        { id: "bulking", label: "Bulking", content: (
          <div className="cols">
            <div className="col">
              <section className="section">
                <h2>{t("Supaya yang naik otot, bukan lemak")}</h2>
                {list(
                  t("**Naik pelan.** Targetnya 0,1–0,3 kg per minggu. Lebih cepat dari itu biasanya lemak yang bertambah."),
                  t("**Penuhi protein tiap hari**, dibagi ke beberapa kali makan. Rest day juga, karena otot dibangun saat istirahat."),
                  t("**Latihannya harus makin berat.** Makan banyak tanpa latihan yang naik hanya menambah lemak."),
                  t("**Tidur 7–9 jam.** Kurang tidur membuat latihan dan nafsu makan berantakan."),
                  t("**Ikuti timbangan, bukan perasaan.** Saran kalori muncul sendiri setelah 3 kali timbang mingguan."),
                )}
                <p><Link href="/badan?tab=berat#saran">{t("Lihat saran kalori")}</Link></p>
              </section>

              <section className="section">
                <h2>{t("Kalau susah makan banyak")}</h2>
                {list(
                  t("Baru sanggup 2–3 kali makan? Tidak apa-apa, yang dinilai total seharinya. Pilih jumlahnya di Hari ini, tab Makan."),
                  t("Tambah satu camilan kecil dulu, misalnya telur rebus atau susu. Kalau sudah terbiasa, naikkan jumlah makannya."),
                  t("Nyalakan **mode naik bertahap** di Hari ini, tab Makan, supaya porsinya naik pelan-pelan."),
                  t("Minum setelah makan, bukan sebelumnya. Air membuat perut cepat penuh."),
                  t("Kalau sudah kenyang, tambah yang padat kalori, bukan nasi satu piring lagi."),
                  t("Susu lebih gampang masuk daripada makanan. Satu gelas berisi sekitar 7 g protein."),
                  t("Makan yang terlewat dibagi ke dua makan berikutnya, jangan dihabiskan sekaligus malam-malam."),
                )}
              </section>

              <section className="section">
                <h2>{t("Tambahan yang padat kalori")}</h2>
                {list(
                  t("**2 sendok makan kacang tanah:** 80 kkal, protein 6 g."),
                  t("**1 sendok makan selai kacang:** 80 kkal, protein 6 g."),
                  t("**2 potong sedang tempe:** 80 kkal, protein 6 g."),
                  t("**1 butir telur:** 75 kkal, protein 7 g."),
                  t("**1 sendok teh minyak, ⅓ gelas santan, atau ½ buah alpukat:** 50 kkal."),
                )}
                <p className="muted">{t("Contoh tambahan 150 kkal: 1 butir telur dan 1 sendok makan selai kacang.")}</p>
              </section>
            </div>

            <div className="col">
              <section className="section">
                <h2>{t("Perut sixpack")}</h2>
                {list(
                  t("Sixpack butuh dua hal: otot perut yang tebal dan lemak perut yang tipis."),
                  t("Selama bulking, tugasmu menebalkan ototnya. Jangan lewatkan latihan core di hari Jumat atau Sabtu."),
                  t("Naik berat yang pelan menjaga lemaknya tetap tipis, jadi tidak perlu cutting lama nanti."),
                  t("Sit-up ratusan kali tidak membakar lemak perut. Pilih versi yang lebih sulit kalau sudah terasa ringan."),
                )}
              </section>

              <section className="section">
                <h2>{t("Core kuat dan form rapi")}</h2>
                {list(
                  t("Di plank dan hollow, pinggang tidak boleh melengkung. Begitu melengkung, setnya selesai."),
                  t("Lima ulangan rapi lebih baik daripada sepuluh yang asal."),
                  t("Belum bisa rapi? Pakai versi lebih mudah dulu. Itu bukan mundur."),
                  t("Rekam dirimu dari samping seminggu sekali, lalu bandingkan dengan gambar gerakannya."),
                )}
              </section>

              <section className="section">
                <h2>{t("Kaki yang kuat")}</h2>
                {list(
                  t("Hari Rabu jangan bolong. Itu satu-satunya hari kaki dalam seminggu."),
                  t("Turun pelan sekitar 3 detik, tahan sebentar di bawah, lalu naik."),
                  t("Kalau semua set terasa ringan, pakai versi satu kaki atau tambah beban di tas ransel."),
                  t("Kardio secukupnya sesuai jadwal. Terlalu banyak akan memakan kalori untuk otot."),
                )}
              </section>

              <section className="section">
                <h2>{t("Yang tidak perlu")}</h2>
                {list(
                  t("**Mass gainer mahal.** Isinya kebanyakan karbo. Nasi, telur, tempe, dan susu lebih murah."),
                  t("**Makan junk food sebanyak-banyaknya.** Beratnya memang naik, tapi lemaknya ikut banyak."),
                )}
                <p>{t("Berat tetap tidak naik atau malah turun walau makan sudah cukup sebaiknya diperiksakan ke dokter.")}</p>
              </section>
            </div>
          </div>
        ) },
        { id: "cutting", label: "Cutting", content: (
          <div className="cols">
            <div className="col">
              <section className="section">
                <h2>{t("Belum waktunya di plan ini")}</h2>
                <p>
                  <Rich text={t("Cutting artinya mengurangi kalori supaya lemak turun. Seluruh plan 2027 dirancang untuk **naik**, jadi cutting sekarang berisiko mengurangi otot yang sedang dibangun.")} />
                </p>
                <p>{t("Bagian ini untuk nanti, sesudah plan selesai.")}</p>
              </section>

              <section className="section">
                <h2>{t("Kapan boleh mulai?")}</h2>
                <p>{t("Kalau semua ini sudah terpenuhi:")}</p>
                {list(
                  t("Berat sudah sampai target akhir plan."),
                  t("BMI masih di atas 18,5, juga sesudah beratnya turun nanti."),
                  t("Otot perut sudah terasa keras, tapi tertutup lemak."),
                  t("Tidak sedang sakit atau kurang tidur."),
                )}
                <p className="muted">{t("BMI = berat (kg) dibagi tinggi (m) dua kali. Contoh: 70 kg dan 1,75 m menghasilkan 70 ÷ 1,75 ÷ 1,75 = 22,9.")}</p>
              </section>
            </div>

            <div className="col">
              <section className="section">
                <h2>{t("Caranya nanti")}</h2>
                {list(
                  t("**Turun pelan**, sekitar 0,5–1% berat badan per minggu. Untuk 70 kg, itu 0,35–0,7 kg."),
                  t("**Kurangi 150 kkal dulu**, lalu lihat timbangan 2 minggu. Kalau belum turun, kurangi lagi."),
                  t("**Potong dari nasi, gula, dan gorengan.** Protein jangan ikut dipotong."),
                  t("**Latihan tetap berat.** Itu yang memberi tanda ke badan supaya ototnya dipertahankan."),
                  t("**Perbanyak sayur** supaya tetap kenyang."),
                )}
              </section>

              <section className="section">
                <h2>{t("Jangan dilakukan")}</h2>
                {list(
                  t("Diet ekstrem atau melewatkan makan seharian. Ototnya ikut hilang."),
                  t("Menahan minum supaya perut terlihat kering. Dehidrasi itu berbahaya."),
                  t("Menambah kardio terus-menerus sambil makan makin sedikit."),
                )}
                <p>{t("Berhenti dan kembali makan normal kalau kekuatan turun terus, sering pusing, atau susah tidur.")}</p>
              </section>
            </div>
          </div>
        ) },
      ]} />

      <footer className="small muted sources">
        <p>{t("Kecepatan naik berasal dari plan-mu. Kandungan makanan dari Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014).")}</p>
        <p>
          {t("Bacaan:")}{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/31247944/" target="_blank" rel="noreferrer">{t("makan saat menambah otot (2019)")}</a>,{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/24864135/" target="_blank" rel="noreferrer">{t("makan saat menurunkan lemak (2014)")}</a>.
        </p>
      </footer>
    </>
  );
}
