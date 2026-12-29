import { savePlanData, saveTest, saveWeight } from "@/app/actions";
import { Nav } from "@/components/nav";
import { SaveForm } from "@/components/save-form";
import { WeightChart } from "@/components/weight-chart";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getEstimate, getIntake, getTests, getWeights, type CycleTest } from "@/lib/db";
import { estimateAt, estimatePoints } from "@/lib/input";
import { START, addDays, formatShort, inRange, mondayOf, planFor, todayWib } from "@/lib/plan";

const TESTS: { name: Exclude<keyof CycleTest, "cycle">; label: string }[] = [
  { name: "pushup_knee", label: "Push-up lutut" },
  { name: "pushup", label: "Push-up" },
  { name: "squat", label: "Squat" },
  { name: "plank", label: "Plank (detik)" },
];

const kg = (value: number) => value.toFixed(1).replace(".", ",");
const signed = (value: number) => (value > 0 ? "+" : value < 0 ? "−" : "") + kg(Math.abs(value));

export default async function BodyPage() {
  await requireLogin();
  const today = todayWib(now());
  const open = inRange(today);
  const week = mondayOf(today);
  const cycle = planFor(today)?.cycle ?? null;
  const [weights, tests, estimate, intake] = await Promise.all([
    getWeights(), getTests(), getEstimate(), getIntake(),
  ]);
  const thisWeek = weights.find((row) => row.week === week);
  const thisTest = tests.find((row) => row.cycle === cycle);
  const rows = weights.map((row, i) => ({
    date: row.week,
    kg: row.kg,
    target: estimate && estimateAt(estimate, row.week),
    change: i > 0 ? row.kg - weights[i - 1].kg : null,
  }));

  return (
    <>
      <main className="page">
        <h1>Badan</h1>

        <section className="section">
          <h2>Berat minggu ini</h2>
          {open ? (
            <>
              <p className="muted">
                {formatShort(week)} – {formatShort(addDays(week, 6))}. Bisa diubah sampai Minggu pukul 24.00 WIB.
              </p>
              <SaveForm key={week} action={saveWeight.bind(null, week)} button="Simpan berat">
                <label className="field">
                  Berat badan (kg)
                  <input name="kg" inputMode="decimal" placeholder="contoh: 60,5" autoComplete="off" required defaultValue={thisWeek ? String(thisWeek.kg).replace(".", ",") : ""} />
                </label>
              </SaveForm>
            </>
          ) : (
            <p>{today < START ? "Bisa diisi mulai 1 Januari 2027." : "Pencatatan 2027 sudah selesai."}</p>
          )}
          <details>
            <summary>Cara menimbang supaya angkanya akurat</summary>
            <ol className="steps">
              <li>Timbang pagi setelah bangun dan buang air, sebelum makan, minum, atau latihan.</li>
              <li>Taruh timbangan di lantai keras dan rata, bukan di karpet. Pastikan angkanya 0 sebelum dinaiki.</li>
              <li>Lepas sepatu, kosongkan kantong, dan pakai baju tipis yang sama setiap kali.</li>
              <li>Berdiri tegak dan diam, berat terbagi rata di dua kaki, sampai angkanya berhenti.</li>
              <li>Turun, lalu timbang sekali lagi. Kalau angkanya beda jauh, pindahkan timbangan ke tempat yang lebih rata.</li>
              <li>Ulangi di 2 atau 3 pagi berbeda dalam seminggu, lalu isi rata-ratanya di sini.</li>
              <li>Selalu pakai timbangan yang sama.</li>
            </ol>
            <p className="muted" style={{ marginTop: 12 }}>
              Berat bisa naik turun dari hari ke hari karena air dan makanan. Lihat arahnya selama beberapa minggu, bukan satu angka.
            </p>
          </details>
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
                    <thead><tr><th>Minggu mulai</th><th>Berat</th><th>Berubah</th>{estimate && <th>Perkiraan</th>}</tr></thead>
                    <tbody>
                      {rows.toReversed().map((row) => (
                        <tr key={row.date}>
                          <td>{formatShort(row.date)}</td>
                          <td>{kg(row.kg)}</td>
                          <td>{row.change === null ? "–" : signed(row.change)}</td>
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

        <section className="section">
          <h2>Tes awal siklus</h2>
          {cycle ? (
            <>
              <p className="muted">Siklus {cycle}. Lakukan sekali sampai batas gerakan masih rapi. Bisa diubah selama siklus ini.</p>
              <SaveForm key={cycle} action={saveTest.bind(null, cycle)} button="Simpan hasil tes">
                <div className="fields">
                  {TESTS.map(({ name, label }) => (
                    <label className="field" key={name}>
                      {label}
                      <input name={name} inputMode="numeric" autoComplete="off" defaultValue={thisTest?.[name] ?? ""} />
                    </label>
                  ))}
                </div>
              </SaveForm>
            </>
          ) : (
            <p>{today < addDays(START, 3) ? "Bisa diisi mulai siklus 1, 4 Januari 2027." : "Semua siklus sudah selesai."}</p>
          )}
          {tests.length > 0 && (
            <div className="scroll">
              <table>
                <thead><tr><th>Siklus</th>{TESTS.map(({ name, label }) => <th key={name}>{label}</th>)}</tr></thead>
                <tbody>
                  {tests.map((test) => (
                    <tr key={test.cycle}>
                      <td>{test.cycle}</td>
                      {TESTS.map(({ name }) => <td key={name}>{test[name] ?? "–"}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="section" id="data-plan">
          <h2>Data plan</h2>
          <p className="muted">
            Target intake {intake ? "sudah" : "belum"} masuk, perkiraan berat {estimate ? "sudah" : "belum"} masuk.
          </p>
          <details open={!intake || !estimate}>
            <summary>{intake && estimate ? "Ganti data plan" : "Masukkan data plan"}</summary>
            <SaveForm action={savePlanData} button="Simpan data plan">
              <label className="field">
                Tempel seluruh isi data-untuk-web.txt dari folder panduan
                <textarea name="text" rows={5} required />
              </label>
            </SaveForm>
          </details>
        </section>
      </main>
      <Nav current="/badan" />
    </>
  );
}
