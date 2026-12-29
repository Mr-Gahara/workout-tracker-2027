import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bar } from "@/components/bar";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks } from "@/lib/db";
import { HOW_TO, SESSIONS } from "@/lib/exercises";
import { PHASES, daysBetween, formatDate, formatShort, todayWib } from "@/lib/plan";
import { tally } from "@/lib/stats";

type Props = { params: Promise<{ fase: string }> };

const findPhase = async ({ params }: Props) => {
  const { fase } = await params;
  return PHASES.find(({ slug }) => slug === fase);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: `Fase ${(await findPhase(props))?.name ?? ""}` };
}

function HowTo({ name }: { name: string }) {
  const { how, easier, harder } = HOW_TO[name];
  return (
    <div className="small">
      <p>{how}</p>
      <p><strong>Lebih mudah:</strong> {easier}</p>
      <p><strong>Lebih sulit:</strong> {harder}</p>
    </div>
  );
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
  const lightCycles = phase.cycles.filter(({ number }) => [1, 4, 7, 10, 13].includes(number)).map(({ number }) => number);
  const heavyCycles = phase.cycles.filter(({ number }) => [3, 6, 9, 13].includes(number)).map(({ number }) => number);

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
          Angkanya set × jumlah, dari awal sampai akhir fase. Naiknya pelan tiap minggu. Ketuk gerakan untuk melihat caranya.
        </p>
        <div className="sessions">
          {SESSIONS[phase.number - 1].map(({ day, weeks, target, exercises, cardio }) => (
            <article key={day + weeks} className="card section">
              <div>
                <h3>{day}: {target}</h3>
                <p className="small muted">{weeks === "semua minggu" ? "Setiap minggu" : `Hanya ${weeks}`}</p>
              </div>
              <div>
                {exercises.map(({ name, unit, from, to }, i) => (
                  <details key={name} className="exercise">
                    <summary>
                      <span>{i + 1}. {name}</span>
                      <span className="small muted">{from[0]} × {from[1]} → {to[0]} × {to[1]} {unit}</span>
                    </summary>
                    <HowTo name={name} />
                  </details>
                ))}
                {cardio && (
                  <details className="exercise">
                    <summary>
                      <span>Kardio: {cardio[0].toLowerCase()}</span>
                      <span className="small muted">{cardio[1]} → {cardio[2]} menit</span>
                    </summary>
                    <HowTo name={cardio[0]} />
                  </details>
                )}
              </div>
            </article>
          ))}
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
