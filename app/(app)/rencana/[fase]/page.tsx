import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bar } from "@/components/bar";
import { ExerciseGuide, ExerciseThumb, FigureLegend } from "@/components/exercise-guide";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks } from "@/lib/db";
import { SESSIONS } from "@/lib/exercises";
import { PHASES, daysBetween, formatDate, formatShort, todayWib } from "@/lib/plan";
import { tally } from "@/lib/stats";
import { HEAVY_CYCLES, LIGHT_CYCLES, progression } from "@/lib/workout";

type Props = { params: Promise<{ fase: string }> };

const findPhase = async ({ params }: Props) => {
  const { fase } = await params;
  return PHASES.find(({ slug }) => slug === fase);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: `Fase ${(await findPhase(props))?.name ?? ""}` };
}

export default async function PhasePage(props: Props) {
  await requireLogin();
  const phase = await findPhase(props);
  if (!phase) notFound();

  const today = todayWib(now());
  const checks = await getChecks();
  const current = today >= phase.start && today <= phase.end;
  const length = daysBetween(phase.start, phase.end) + 1;
  const next = PHASES[phase.number];
  const lightCycles = phase.cycles.filter(({ number }) => LIGHT_CYCLES.includes(number)).map(({ number }) => number);
  const heavyCycles = phase.cycles.filter(({ number }) => HEAVY_CYCLES.includes(number)).map(({ number }) => number);

  return (
    <>
      <header className="section">
        <p><Link href="/rencana">Kembali ke Rencana</Link></p>
        <div>
          <p className="muted">Fase {phase.number} dari {PHASES.length}</p>
          <h1>{phase.name}</h1>
        </div>
        <p>{phase.focus}</p>
        <p className="muted">
          {formatDate(phase.start)} – {formatDate(phase.end)}, {length / 7} minggu.{" "}
          {current
            ? `Sekarang hari ke-${daysBetween(phase.start, today) + 1} dari ${length}.`
            : today > phase.end ? "Sudah selesai." : `Mulai ${daysBetween(today, phase.start)} hari lagi.`}
        </p>
      </header>

      <div className="cols">
        <section className="section">
          <h2>Progres</h2>
          <ul className="bars">
            <Bar label="Seluruh fase" tally={tally(checks, phase.start, phase.end, today)} />
            {phase.cycles.map(({ number, start, end }) => (
              <Bar key={number} label={`Siklus ${number}`} note={`${formatShort(start)} – ${formatShort(end)}`} tally={tally(checks, start, end, today)} />
            ))}
          </ul>
        </section>

        <section className="section">
          <h2>Cara menjalankan</h2>
          <ul className="steps">
            <li>Minggu 1 dan 3 berisi 4 hari latihan. Minggu 2 dan 4 berisi 5 hari latihan.</li>
            <li>Minggu 1 di siklus {lightCycles.join(" dan ")} ringan, cukup 2 set.</li>
            <li>Di siklus {heavyCycles.join(" dan ")}, gerakan nomor 1 dan 2 jadi 4 set, kecuali di minggu ringan.</li>
            <li>Berhenti saat masih sanggup 1–2 kali lagi dengan gerakan rapi.</li>
            <li>Kalau belum sanggup, pakai versi lebih mudah. Kalau semua set terasa ringan, pakai versi lebih sulit.</li>
          </ul>
        </section>
      </div>

      <section className="section">
        <h2>Latihan di fase ini</h2>
        <p className="muted">
          Angkanya set × jumlah, dari awal sampai akhir fase. Naiknya pelan tiap minggu. Ketuk gerakan untuk melihat gambar caranya.
        </p>
        <FigureLegend />
        <div className="sessions">
          {SESSIONS[phase.number - 1].map((session) => {
            const { day, weeks, target, exercises, cardio } = session;
            return (
              <article key={day + weeks} className="card section">
                <div>
                  <h3>{day}: {target}</h3>
                  <p className="small muted">{weeks === "semua minggu" ? "Setiap minggu" : `Hanya ${weeks}`}</p>
                </div>
                <div>
                  {exercises.map(({ name, unit }, i) => {
                    const { from, to } = progression(phase.number, session, i);
                    return (
                      <details key={name} className="exercise">
                        <summary>
                          <ExerciseThumb name={name} />
                          <span>
                            {i + 1}. {name}
                            <span className="small muted">{from.sets} × {from.reps} → {to.sets} × {to.reps} {unit}</span>
                          </span>
                        </summary>
                        <ExerciseGuide name={name} />
                      </details>
                    );
                  })}
                  {cardio && (
                    <details className="exercise">
                      <summary>
                        <ExerciseThumb name={cardio.name} />
                        <span>
                          Kardio: {cardio.name.toLowerCase()}
                          <span className="small muted">{cardio.minutes[0]} → {cardio.minutes[cardio.minutes.length - 1]} menit</span>
                        </span>
                      </summary>
                      <ExerciseGuide name={cardio.name} />
                    </details>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section">
        <h2>Cek keamanan meja, kursi, dan tas</h2>
        <ul className="steps">
          <li>Pakai meja kayu yang berat dan kokoh, bukan meja kaca, lipat, atau plastik.</li>
          <li>Sebelum Row Meja, tarik tepinya pelan. Kalau terangkat atau goyang, ganti dengan Row Tas Ransel.</li>
          <li>Kursi harus menempel ke dinding dan tidak beroda.</li>
          <li>Isi tas ransel mulai dari 3–5 kg. Tambah 0,5–1 kg kalau semua set terasa ringan.</li>
          <li>Berhenti kalau ada nyeri tajam di sendi, nyeri dada, pusing, atau sesak tidak wajar.</li>
        </ul>
      </section>

      {next && <Link className="button plain" href={`/rencana/${next.slug}`}>Fase berikutnya: {next.name}</Link>}
    </>
  );
}
