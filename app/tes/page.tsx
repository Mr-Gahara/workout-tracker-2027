import Link from "next/link";
import { saveTest, skipTest } from "@/app/actions";
import { ExerciseGuide } from "@/components/exercise-guide";
import { KeepCurrent } from "@/components/keep-current";
import { MoveList } from "@/components/move-list";
import { SaveForm } from "@/components/save-form";
import { Settings } from "@/components/settings";
import { WeighDialog } from "@/components/weigh-dialog";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getDiet, getTests, hasWeight } from "@/lib/db";
import { isFasting } from "@/lib/diet";
import { TEST_WARMUP } from "@/lib/guide";
import { CYCLES, fullDate, isTestDeadline, isWeighDay, lockTime, openTest, testDeadline, todayWib } from "@/lib/plan";
import { getT } from "@/lib/preferences";
import { TESTS } from "@/lib/review";

/** Laman tersendiri tanpa sidebar. Terbuka sendiri di minggu pertama siklus, lihat lib/test-week.ts. */
export default async function TestPage() {
  await requireLogin();
  const t = await getT();
  const time = now();
  const today = todayWib(time);
  const cycle = openTest(today);
  const test = (await getTests()).find((row) => row.cycle === cycle);
  const mustFill = !test && isTestDeadline(today);
  const next = CYCLES.find(({ start }) => start > today);
  const mustWeigh = isWeighDay(today) && !(await hasWeight(today));

  return (
    <main className="page test-page">
      <header className="section">
        <div className="test-top">
          {cycle && !test
            ? !mustFill && <form action={skipTest}><button className="button plain">{t("Lewati dulu")}</button></form>
            : <Link href="/badan?tab=tes">{t("Kembali")}</Link>}
          <Settings />
        </div>
        <h1>{cycle ? t("Tes awal siklus {cycle}", { cycle }) : t("Tes awal siklus")}</h1>
        {cycle ? (
          <p>
            {t(mustFill
              ? "Hari ini batas terakhir tesnya. Halaman lain terbuka setelah hasilnya tersimpan."
              : "Butuh sekitar 15 menit untuk melihat apakah kamu makin kuat.")}
            {!mustFill && ` ${t("Bisa diisi atau diubah sampai {date}.", { date: fullDate(testDeadline(cycle), t) })}`}
          </p>
        ) : (
          <p>{next ? t("Formulirnya dibuka {date}.", { date: fullDate(next.start, t) }) : t("Semua tes sudah selesai.")}</p>
        )}
      </header>

      <section className="section">
        <h2>{t("Cara melakukannya")}</h2>
        <ol className="steps">
          <li>{t("Lakukan sesudah pemanasan dan sebelum latihan, satu kali untuk tiap gerakan.")}</li>
          <li>{t("Push-up lutut, push-up, dan squat: ulangi sebanyak mungkin tanpa berhenti. Selesai begitu gerakannya mulai tidak rapi.")}</li>
          <li>{t("Plank: tahan selama mungkin, selesai begitu pinggul turun. Hitung detiknya.")}</li>
          <li>{t("Istirahat 2–3 menit di antara gerakan.")}</li>
          <li>{t("Tulis angka terakhir yang masih rapi. Kalau belum sanggup push-up, isi 0.")}</li>
        </ol>
        <MoveList title={t("Pemanasan sebelum tes")} duration={t("{n} menit", { n: 5 })} moves={TEST_WARMUP} legend={t("Setiap gerakan terlihat dari dua sudut.")}>
          {t("Lakukan sebelum latihan, dengan gerakan pelan dan tanpa beban.")}
        </MoveList>
        <details>
          <summary>{t("Lihat gambar keempat gerakan tes")}</summary>
          {["Push-up Lutut", "Push-up", "Squat", "Plank"].map((name) => (
            <div key={name} className="guide test-move">
              <h3>{t(name)}</h3>
              <ExerciseGuide name={name} />
            </div>
          ))}
        </details>
      </section>

      {cycle && (
        <section className="section">
          <h2>{t("Isi hasilnya")}</h2>
          <SaveForm key={cycle} action={saveTest.bind(null, cycle)} button={t("Simpan hasil tes")}>
            <div className="fields">
              {TESTS.map(({ name, label, unit }) => (
                <label className="field" key={name}>
                  {t(label)} ({t(unit)})
                  <input name={name} inputMode="numeric" pattern="[0-9]{1,4}" autoComplete="off" required defaultValue={test?.[name] ?? ""} />
                </label>
              ))}
            </div>
          </SaveForm>
        </section>
      )}
      <KeepCurrent lockAt={lockTime(today)} serverNow={time.getTime()} />
      {mustWeigh && <WeighDialog date={today} fasting={isFasting(await getDiet(), today)} />}
    </main>
  );
}
