import { saveTest } from "@/app/actions";
import { ExerciseGuide } from "@/components/exercise-guide";
import { Rich } from "@/components/lang";
import { PlanDataForm } from "@/components/plan-data-form";
import { SaveForm } from "@/components/save-form";
import { WeighForm, WeighSteps } from "@/components/weigh-form";
import { WeightChart } from "@/components/weight-chart";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getEstimate, getIntake, getTests, getWeights, type CycleTest } from "@/lib/db";
import { decimal } from "@/lib/i18n";
import { estimateAt, estimatePoints } from "@/lib/input";
import { CYCLES, PLAN_START, daysBetween, formatDate, formatShort, fullDate, isWeighDay, nextWeighDay, planFor, todayWib } from "@/lib/plan";
import { getT } from "@/lib/preferences";

const TESTS: { name: Exclude<keyof CycleTest, "cycle">; label: string; unit: string }[] = [
  { name: "pushup_knee", label: "Push-up lutut", unit: "kali" },
  { name: "pushup", label: "Push-up", unit: "kali" },
  { name: "squat", label: "Squat", unit: "kali" },
  { name: "plank", label: "Plank", unit: "detik" },
];

const signed = (value: number, text: string) => (value > 0 ? "+" : value < 0 ? "−" : "") + text;

export default async function BodyPage() {
  await requireLogin();
  const t = await getT();
  const kg = (value: number) => decimal(value.toFixed(1), t);
  const today = todayWib(now());
  const cycle = planFor(today)?.cycle ?? null;
  const [weights, tests, estimate, intake] = await Promise.all([getWeights(), getTests(), getEstimate(), getIntake()]);
  const weighToday = isWeighDay(today);
  const nextWeigh = nextWeighDay(today);
  const nextTest = CYCLES.find(({ start }) => start > today);
  const testToday = CYCLES.some(({ start }) => start === today);
  const thisTest = tests.find((row) => row.cycle === cycle);
  const rows = weights.map((row, i) => ({
    ...row,
    target: estimate && estimateAt(estimate, row.date),
    change: i > 0 ? row.kg - weights[i - 1].kg : null,
  }));

  return (
    <>
      <h1>{t("Badan")}</h1>

      <div className="cols">
        <section className="section">
          <h2>{t("Timbang mingguan")}</h2>
          {weighToday ? (
            <>
              <p>{t("Hari ini jadwal timbang. Angkanya bisa diubah sampai pukul 24.00 WIB.")}</p>
              <WeighForm key={today} date={today} kg={weights.find((row) => row.date === today)?.kg} />
            </>
          ) : nextWeigh ? (
            <p>
              <Rich
                text={t("Jadwalnya setiap Minggu. Berikutnya **{date}**. Formulirnya muncul sendiri saat kamu membuka web di hari itu, dan harus diisi dulu.", {
                  date: fullDate(nextWeigh, t),
                })}
              />
            </p>
          ) : (
            <p>{t("Pencatatan 2027 sudah selesai.")}</p>
          )}
          <h3>{t("Cara menimbang")}</h3>
          <WeighSteps />
          <p className="muted">
            {t("Berat bisa naik turun karena air dan makanan. Lihat arahnya selama beberapa minggu, bukan satu angka.")}
          </p>
        </section>

        <section className="section">
          <h2>{t("Perkembangan berat")}</h2>
          {rows.length === 0 ? (
            <p className="muted">{t("Grafik muncul setelah berat pertama diisi.")}</p>
          ) : (
            <>
              <WeightChart weights={rows} estimate={estimate && estimatePoints(estimate)} today={today} />
              <details>
                <summary>{t("Lihat semua angka")}</summary>
                <div className="scroll">
                  <table>
                    <thead><tr><th>{t("Tanggal")}</th><th>{t("Berat")}</th><th>{t("Berubah")}</th>{estimate && <th>{t("Perkiraan")}</th>}</tr></thead>
                    <tbody>
                      {rows.toReversed().map((row) => (
                        <tr key={row.date}>
                          <td>{formatShort(row.date, t)}</td>
                          <td>{kg(row.kg)}</td>
                          <td>{row.change === null ? "–" : signed(row.change, kg(Math.abs(row.change)))}</td>
                          {estimate && <td>{row.target === null ? "–" : kg(row.target)}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          )}
        </section>
      </div>

      <section className="section" id="tes">
        <h2>{t("Tes awal siklus")}</h2>
        <div className="cols">
          <div className="section">
            <h3>{t("Kapan diisi?")}</h3>
            <p>
              <Rich text={t("Rutin **setiap 4 minggu sekali, di hari Senin pertama siklus baru**. Totalnya {count} kali setahun.", { count: CYCLES.length })} />
            </p>
            {testToday ? (
              <p><Rich text={t("**Hari ini jadwal tes siklus {cycle}.** Lakukan sesudah pemanasan, sebelum latihan.", { cycle: cycle! })} /></p>
            ) : (
              nextTest && (
                <p>
                  <Rich
                    text={t("Tes berikutnya: **{date}** (siklus {cycle}, {n} hari lagi).", {
                      date: fullDate(nextTest.start, t), cycle: nextTest.number, n: daysBetween(today, nextTest.start),
                    })}
                  />
                </p>
              )
            )}
            <p className="muted">{t("Kalau hari Senin itu tidak sempat, masih bisa menyusul sampai siklusnya selesai.")}</p>
            <details>
              <summary>{t("Lihat jadwal {count} tes", { count: CYCLES.length })}</summary>
              <ol className="schedule">
                {CYCLES.map(({ number, start, end }) => (
                  <li key={number} aria-current={number === cycle ? "step" : undefined}>
                    <span>{t("Siklus {number}", { number })}: {fullDate(start, t)}</span>
                    <span className="small muted">
                      {t(tests.some((row) => row.cycle === number) ? "Sudah diisi" : today > end ? "Terlewat" : number === cycle ? "Belum diisi" : "")}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
            <h3>{t("Untuk apa?")}</h3>
            <p>
              {t("Mengukur apakah badanmu makin kuat. Tes yang sama diulang tiap 4 minggu lalu dibandingkan. Hasilnya juga membantu memilih versi gerakan yang pas.")}
            </p>
            <h3>{t("Cara melakukannya")}</h3>
            <ol className="steps">
              <li>{t("Lakukan sesudah pemanasan dan sebelum latihan, satu kali untuk tiap gerakan.")}</li>
              <li>{t("Push-up lutut, push-up, dan squat: ulangi sebanyak mungkin tanpa berhenti. Selesai begitu gerakannya mulai tidak rapi.")}</li>
              <li>{t("Plank: tahan selama mungkin, selesai begitu pinggul turun. Hitung detiknya.")}</li>
              <li>{t("Istirahat 2–3 menit di antara gerakan.")}</li>
              <li>{t("Tulis angka terakhir yang masih rapi. Kalau belum sanggup push-up, isi 0.")}</li>
            </ol>
            <details>
              <summary>{t("Lihat gambar keempat gerakan tes")}</summary>
              {["Push-up Lutut", "Push-up", "Squat", "Plank"].map((name) => (
                <div key={name} className="guide test-move">
                  <h4>{t(name)}</h4>
                  <ExerciseGuide name={name} />
                </div>
              ))}
            </details>
            <h3>{t("Cara membaca hasilnya")}</h3>
            <ul className="steps">
              <li>{t("Naik dari siklus lalu: latihanmu berhasil, lanjutkan.")}</li>
              <li>{t("Sama atau turun: cek tidur, intake, dan hari yang bolong. Pakai versi lebih mudah kalau perlu.")}</li>
            </ul>
          </div>
          <div className="section">
            {cycle ? (
              <>
                <h3>{t("Isi hasil siklus {cycle}", { cycle })}</h3>
                <p className="muted">{t("Bisa diubah sampai {date}. Sesudah itu terkunci.", { date: formatDate(CYCLES[cycle - 1].end, t) })}</p>
                <SaveForm key={cycle} action={saveTest.bind(null, cycle)} button={t("Simpan hasil tes")}>
                  <div className="fields">
                    {TESTS.map(({ name, label, unit }) => (
                      <label className="field" key={name}>
                        {t(label)} ({t(unit)})
                        <input name={name} inputMode="numeric" autoComplete="off" defaultValue={thisTest?.[name] ?? ""} />
                      </label>
                    ))}
                  </div>
                </SaveForm>
              </>
            ) : (
              <p>{t(today < PLAN_START ? "Bisa diisi mulai siklus 1, 4 Januari 2027." : "Semua siklus sudah selesai.")}</p>
            )}
            {tests.length > 0 && (
              <>
                <h3>{t("Hasil semua siklus")}</h3>
                <p className="small muted">{t("Angka kecil adalah perubahan dari tes sebelumnya.")}</p>
                <div className="scroll">
                  <table>
                    <thead><tr><th>{t("Siklus")}</th>{TESTS.map(({ name, label }) => <th key={name}>{t(label)}</th>)}</tr></thead>
                    <tbody>
                      {tests.map((test, i) => (
                        <tr key={test.cycle}>
                          <td>{test.cycle}</td>
                          {TESTS.map(({ name }) => {
                            const value = test[name];
                            const before = tests[i - 1]?.[name];
                            return (
                              <td key={name}>
                                {value ?? "–"}
                                {value !== null && before != null && (
                                  <span className="small muted"> {signed(value - before, String(Math.abs(value - before)))}</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section" id="data-plan">
        <h2>{t("Data plan")}</h2>
        <div className="cols">
          <div className="section">
            <h3>{t("Untuk apa?")}</h3>
            <p>{t("Mengisi angka pribadi dari plan-mu ke web ini. Dipakai di dua tempat:")}</p>
            <ul className="steps">
              <li>
                <Rich text={t(intake ? "**Target intake** di tab Hari ini: sudah masuk." : "**Target intake** di tab Hari ini: belum masuk.")} />
              </li>
              <li>
                <Rich text={t(estimate ? "**Garis perkiraan** di grafik berat: sudah masuk." : "**Garis perkiraan** di grafik berat: belum masuk.")} />
              </li>
            </ul>
            <p className="muted">
              {t("Angkanya tidak ditulis di kode karena kodenya publik. Yang kamu masukkan hanya tersimpan di database milikmu.")}
            </p>
          </div>
          <div className="section">
            <h3>{t("Cara memakainya")}</h3>
            <ol className="steps">
              <li>{t("Buka folder workout plan 2027, lalu panduan.")}</li>
              <li>{t("Pilih file data-untuk-web.txt di bawah ini, atau salin isinya.")}</li>
              <li>{t("Tekan Simpan data plan.")}</li>
            </ol>
            <p>
              {t(intake && estimate
                ? "Kamu sudah selesai. Ulangi hanya kalau angka di plan berubah."
                : "Cukup sekali di awal. Ulangi hanya kalau angka di plan berubah.")}
            </p>
            <details open={!intake || !estimate}>
              <summary>{t(intake && estimate ? "Ganti data plan" : "Masukkan data plan")}</summary>
              <PlanDataForm />
            </details>
          </div>
        </div>
      </section>
    </>
  );
}
