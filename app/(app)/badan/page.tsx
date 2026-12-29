import Link from "next/link";
import { saveTest } from "@/app/actions";
import { ExerciseGuide } from "@/components/exercise-guide";
import { PlanDataForm } from "@/components/plan-data-form";
import { SaveForm } from "@/components/save-form";
import { WeighForm, WeighSteps } from "@/components/weigh-form";
import { WeightChart } from "@/components/weight-chart";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getEstimate, getIntake, getTests, getWeights, type CycleTest } from "@/lib/db";
import { estimateAt, estimatePoints } from "@/lib/input";
import { CYCLES, PLAN_START, daysBetween, formatDate, formatShort, isWeighDay, nextWeighDay, planFor, todayWib } from "@/lib/plan";

const TESTS: { name: Exclude<keyof CycleTest, "cycle">; label: string; unit: string }[] = [
  { name: "pushup_knee", label: "Push-up lutut", unit: "kali" },
  { name: "pushup", label: "Push-up", unit: "kali" },
  { name: "squat", label: "Squat", unit: "kali" },
  { name: "plank", label: "Plank", unit: "detik" },
];

const kg = (value: number) => value.toFixed(1).replace(".", ",");
const signed = (value: number, text: string) => (value > 0 ? "+" : value < 0 ? "−" : "") + text;

export default async function BodyPage() {
  await requireLogin();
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
      <h1>Badan</h1>

      <div className="cols">
        <section className="section">
          <h2>Timbang mingguan</h2>
          {weighToday ? (
            <>
              <p>Hari ini jadwal timbang. Angkanya bisa diubah sampai pukul 24.00 WIB.</p>
              <WeighForm key={today} date={today} kg={weights.find((row) => row.date === today)?.kg} />
            </>
          ) : nextWeigh ? (
            <p>
              Jadwalnya setiap Minggu. Berikutnya <strong>Minggu, {formatDate(nextWeigh)}</strong>.
              Formulirnya muncul sendiri saat kamu membuka web di hari itu, dan harus diisi dulu.
            </p>
          ) : (
            <p>Pencatatan 2027 sudah selesai.</p>
          )}
          <h3>Cara menimbang</h3>
          <WeighSteps />
          <p className="muted">
            Berat bisa naik turun karena air dan makanan. Lihat arahnya selama beberapa minggu, bukan satu angka.
          </p>
        </section>

        <section className="section">
          <h2>Perkembangan berat</h2>
          {rows.length === 0 ? (
            <p className="muted">Grafik muncul setelah berat pertama diisi.</p>
          ) : (
            <>
              <WeightChart weights={rows} estimate={estimate && estimatePoints(estimate)} today={today} />
              <details>
                <summary>Lihat semua angka</summary>
                <div className="scroll">
                  <table>
                    <thead><tr><th>Tanggal</th><th>Berat</th><th>Berubah</th>{estimate && <th>Perkiraan</th>}</tr></thead>
                    <tbody>
                      {rows.toReversed().map((row) => (
                        <tr key={row.date}>
                          <td>{formatShort(row.date)}</td>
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
        <h2>Tes awal siklus</h2>
        <div className="cols">
          <div className="section">
            <h3>Kapan diisi?</h3>
            <p>
              Rutin <strong>setiap 4 minggu sekali, di hari Senin pertama siklus baru</strong>. Totalnya {CYCLES.length} kali setahun.
            </p>
            {testToday ? (
              <p><strong>Hari ini jadwal tes siklus {cycle}.</strong> Lakukan sesudah pemanasan, sebelum latihan.</p>
            ) : (
              nextTest && (
                <p>
                  Tes berikutnya: <strong>Senin, {formatDate(nextTest.start)}</strong> (siklus {nextTest.number},{" "}
                  {daysBetween(today, nextTest.start)} hari lagi).
                </p>
              )
            )}
            <p className="muted">Kalau hari Senin itu tidak sempat, masih bisa menyusul sampai siklusnya selesai.</p>
            <details>
              <summary>Lihat jadwal {CYCLES.length} tes</summary>
              <ol className="schedule">
                {CYCLES.map(({ number, start, end }) => (
                  <li key={number} aria-current={number === cycle ? "step" : undefined}>
                    <span>Siklus {number}: Senin, {formatDate(start)}</span>
                    <span className="small muted">
                      {tests.some((row) => row.cycle === number) ? "Sudah diisi" : today > end ? "Terlewat" : number === cycle ? "Belum diisi" : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
            <h3>Untuk apa?</h3>
            <p>
              Mengukur apakah badanmu makin kuat. Tes yang sama diulang tiap 4 minggu lalu dibandingkan.
              Hasilnya juga membantu memilih versi gerakan yang pas.
            </p>
            <h3>Cara melakukannya</h3>
            <ol className="steps">
              <li>Lakukan sesudah pemanasan dan sebelum latihan, satu kali untuk tiap gerakan.</li>
              <li>Push-up lutut, push-up, dan squat: ulangi sebanyak mungkin tanpa berhenti. Selesai begitu gerakannya mulai tidak rapi.</li>
              <li>Plank: tahan selama mungkin, selesai begitu pinggul turun. Hitung detiknya.</li>
              <li>Istirahat 2–3 menit di antara gerakan.</li>
              <li>Tulis angka terakhir yang masih rapi. Kalau belum sanggup push-up, isi 0.</li>
            </ol>
            <details>
              <summary>Lihat gambar keempat gerakan tes</summary>
              {["Push-up Lutut", "Push-up", "Squat", "Plank"].map((name) => (
                <div key={name} className="guide test-move">
                  <h4>{name}</h4>
                  <ExerciseGuide name={name} />
                </div>
              ))}
            </details>
            <h3>Cara membaca hasilnya</h3>
            <ul className="steps">
              <li>Naik dari siklus lalu: latihanmu berhasil, lanjutkan.</li>
              <li>Sama atau turun: cek tidur, intake, dan hari yang bolong. Pakai versi lebih mudah kalau perlu.</li>
            </ul>
          </div>
          <div className="section">
            {cycle ? (
              <>
                <h3>Isi hasil siklus {cycle}</h3>
                <p className="muted">Bisa diubah sampai {formatDate(CYCLES[cycle - 1].end)}. Sesudah itu terkunci.</p>
                <SaveForm key={cycle} action={saveTest.bind(null, cycle)} button="Simpan hasil tes">
                  <div className="fields">
                    {TESTS.map(({ name, label, unit }) => (
                      <label className="field" key={name}>
                        {label} ({unit})
                        <input name={name} inputMode="numeric" autoComplete="off" defaultValue={thisTest?.[name] ?? ""} />
                      </label>
                    ))}
                  </div>
                </SaveForm>
              </>
            ) : (
              <p>{today < PLAN_START ? "Bisa diisi mulai siklus 1, 4 Januari 2027." : "Semua siklus sudah selesai."}</p>
            )}
            {tests.length > 0 && (
              <>
                <h3>Hasil semua siklus</h3>
                <p className="small muted">Angka kecil adalah perubahan dari tes sebelumnya.</p>
                <div className="scroll">
                  <table>
                    <thead><tr><th>Siklus</th>{TESTS.map(({ name, label }) => <th key={name}>{label}</th>)}</tr></thead>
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
        <h2>Data plan</h2>
        <div className="cols">
          <div className="section">
            <h3>Untuk apa?</h3>
            <p>Mengisi angka pribadi dari plan-mu ke web ini. Dipakai di dua tempat:</p>
            <ul className="steps">
              <li><strong>Target intake</strong> di tab <Link href="/">Hari ini</Link>: {intake ? "sudah masuk." : "belum masuk."}</li>
              <li><strong>Garis perkiraan</strong> di grafik berat: {estimate ? "sudah masuk." : "belum masuk."}</li>
            </ul>
            <p className="muted">
              Angkanya tidak ditulis di kode karena kodenya publik. Yang kamu masukkan hanya tersimpan di database milikmu.
            </p>
          </div>
          <div className="section">
            <h3>Cara memakainya</h3>
            <ol className="steps">
              <li>Buka folder workout plan 2027, lalu panduan.</li>
              <li>Pilih file data-untuk-web.txt di bawah ini, atau salin isinya.</li>
              <li>Tekan Simpan data plan.</li>
            </ol>
            <p>
              {intake && estimate
                ? "Kamu sudah selesai. Ulangi hanya kalau angka di plan berubah."
                : "Cukup sekali di awal. Ulangi hanya kalau angka di plan berubah."}
            </p>
            <details open={!intake || !estimate}>
              <summary>{intake && estimate ? "Ganti data plan" : "Masukkan data plan"}</summary>
              <PlanDataForm />
            </details>
          </div>
        </div>
      </section>
    </>
  );
}
