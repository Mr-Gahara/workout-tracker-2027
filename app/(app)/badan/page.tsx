import Link from "next/link";
import { CalorieAdvice } from "@/components/calorie-advice";
import { DietButton } from "@/components/diet-button";
import { Rich } from "@/components/lang";
import { PlanDataForm } from "@/components/plan-data-form";
import { Tabs } from "@/components/tabs";
import { TestResult } from "@/components/test-result";
import { WeighForm, WeighSteps } from "@/components/weigh-form";
import { WeightChart } from "@/components/weight-chart";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getDiet, getEstimate, getIntake, getMeals, getTests, getWeights } from "@/lib/db";
import { calorieAdvice, caloriesAt, isFasting } from "@/lib/diet";
import { decimal, weightText } from "@/lib/i18n";
import { NUTRIENTS, estimateAt, estimatePoints } from "@/lib/input";
import { CYCLES, START, daysBetween, formatShort, fullDate, isWeighDay, nextWeighDay, openTest, planFor, testDeadline, todayWib } from "@/lib/plan";
import { getT } from "@/lib/preferences";
import { TESTS, reviewTest } from "@/lib/review";
import { openTestFirst } from "@/lib/test-week";

const signed = (value: number, text: string) => (value > 0 ? "+" : value < 0 ? "−" : "") + text;

export default async function BodyPage() {
  await requireLogin();
  await openTestFirst();
  const t = await getT();
  const kg = (value: number) => decimal(value.toFixed(1), t);
  const today = todayWib(now());
  const cycle = planFor(today)?.cycle ?? null;
  const [weights, tests, estimate, intake, checks, diet, meals] = await Promise.all([
    getWeights(), getTests(), getEstimate(), getIntake(), getChecks(), getDiet(), getMeals(),
  ]);
  const advice = calorieAdvice({ diet, weights, checks, meals, estimate, today });
  const calories = caloriesAt(diet, today);
  const fasting = isFasting(diet, today);
  const weighToday = isWeighDay(today);
  const nextWeigh = nextWeighDay(today);
  const nextTest = CYCLES.find(({ start }) => start > today);
  const testCycle = openTest(today);
  const thisTest = tests.find((row) => row.cycle === testCycle);
  const lastTest = tests.at(-1);
  const rows = weights.map((row, i) => ({
    ...row,
    target: estimate && estimateAt(estimate, row.date),
    change: i > 0 ? row.kg - weights[i - 1].kg : null,
  }));

  return (
    <>
      <h1>{t("Badan")}</h1>

      <Tabs tabs={[
        { id: "berat", label: "Berat", content: (
      <>
      {intake && (
        <section className="section" id="saran">
          <h2>{t("Saran kalori")}</h2>
          <CalorieAdvice advice={advice} now={calories} fasting={fasting} ignored={diet.ignored !== null && diet.ignored === weights.at(-1)?.date} t={t} />
          {calories !== 0 && advice.kind !== "bertahap" && <div><DietButton change="kembali" plain>{t("Kembalikan ke angka plan")}</DietButton></div>}
        </section>
      )}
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
          <WeighSteps fasting={fasting} />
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
                          <td>{weightText(row.kg, t)}</td>
                          <td>{row.change === null ? "–" : signed(row.change, weightText(Math.abs(row.change), t))}</td>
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
      </>
        ) },
        { id: "tes", label: "Tes", content: (
      <section className="section">
        <h2>{t("Tes awal siklus")}</h2>
        {lastTest && (
          <TestResult cycle={lastTest.cycle} review={reviewTest(lastTest.cycle, { tests, checks, weights, estimate, today })} />
        )}
        <div className="cols">
          <div className="section">
            <h3>{t("Kapan diisi?")}</h3>
            <p>
              <Rich text={t("Rutin **setiap 4 minggu sekali, di hari Senin pertama siklus baru**. Totalnya {count} kali setahun.", { count: CYCLES.length })} />
            </p>
            {testCycle && !thisTest ? (
              <p><Rich text={t("**Tes siklus {cycle} sedang dibuka.** Isi paling lambat {date}.", { cycle: testCycle, date: fullDate(testDeadline(testCycle), t) })} /></p>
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
            <Link className="button" href="/tes">
              {testCycle ? t(thisTest ? "Ubah hasil siklus {cycle}" : "Isi tes siklus {cycle}", { cycle: testCycle }) : t("Lihat cara tesnya")}
            </Link>
            <p className="muted">
              {t("Laman tes terbuka sendiri di minggu pertama siklus. Senin sampai Sabtu masih bisa dilewati. Di hari Minggu harus diisi dulu, dan sesudah Minggu itu tesnya dianggap terlewat.")}
            </p>
            <details>
              <summary>{t("Lihat jadwal {count} tes", { count: CYCLES.length })}</summary>
              <ol className="schedule">
                {CYCLES.map(({ number, start }) => (
                  <li key={number} aria-current={number === cycle ? "step" : undefined}>
                    <span>{t("Siklus {number}", { number })}: {fullDate(start, t)}</span>
                    <span className="small muted">
                      {t(tests.some((row) => row.cycle === number) ? "Sudah diisi" : today > testDeadline(number) ? "Terlewat" : number === testCycle ? "Belum diisi" : "")}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
            <h3>{t("Untuk apa?")}</h3>
            <p>
              {t("Mengukur apakah badanmu makin kuat. Tes yang sama diulang tiap 4 minggu lalu dibandingkan. Hasilnya juga membantu memilih versi gerakan yang pas.")}
            </p>
          </div>
          <div className="section">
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
        ) },
        { id: "data", label: "Data plan", content: (
      <section className="section">
        <h2>{t("Data plan")}</h2>
        {(intake || estimate) && (
          <div className="card section saved" id="tersimpan">
            <h3>✓ {t(intake && estimate ? "Data plan sudah tersimpan" : intake ? "Baru target intake yang tersimpan" : "Baru perkiraan berat yang tersimpan")}</h3>
            {intake && (
              <>
                <p>{t("Target intake siklus {cycle}:", { cycle: cycle ?? 1 })}</p>
                <div className="scroll">
                  <table>
                    <thead><tr><th>{t("Hari")}</th>{NUTRIENTS.slice(0, 4).map(({ name, label, unit }) => <th key={name}>{t(label)} ({t(unit)})</th>)}</tr></thead>
                    <tbody>
                      {([["kardio", "Latihan dan kardio"], ["latihan", "Latihan"], ["rest", "Rest"]] as const).map(([kind, name]) => (
                        <tr key={kind}>
                          <td>{t(name)}</td>
                          {intake[(cycle ?? 1) - 1][kind].slice(0, 4).map((value, i) => <td key={i}>{decimal(value, t)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {estimate && <p>{t("Perkiraan berat: {from} kg di awal, {to} kg di akhir tahun.", { from: kg(estimate[0]), to: kg(estimate[estimate.length - 1]) })}</p>}
            {today < START && <p className="muted">{t("Target dan menu makannya muncul di Hari ini, tab Makan, mulai 1 Januari.")}</p>}
          </div>
        )}
        <div className="cols">
          <div className="section">
            <h3>{t("Untuk apa?")}</h3>
            <p>{t("Mengisi angka pribadi dari plan-mu ke web ini. Dipakai di dua tempat:")}</p>
            <ul className="steps">
              <li>
                <Rich text={t(intake ? "**Target intake** di Hari ini, tab Makan: sudah masuk." : "**Target intake** di Hari ini, tab Makan: belum masuk.")} />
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
        ) },
      ]} />
    </>
  );
}
