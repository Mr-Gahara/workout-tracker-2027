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
import { getT } from "@/lib/preferences";
import { tally } from "@/lib/stats";
import { HEAVY_CYCLES, LIGHT_CYCLES, progression } from "@/lib/workout";
import { openTestFirst } from "@/lib/test-week";

type Props = { params: Promise<{ fase: string }> };

const findPhase = async ({ params }: Props) => {
  const { fase } = await params;
  return PHASES.find(({ slug }) => slug === fase);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const t = await getT();
  return { title: t("Fase {name}", { name: t((await findPhase(props))?.name ?? "") }) };
}

export default async function PhasePage(props: Props) {
  await requireLogin();
  await openTestFirst();
  const phase = await findPhase(props);
  if (!phase) notFound();
  const t = await getT();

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
        <p><Link href="/rencana?tab=fase">{t("Kembali ke Rencana")}</Link></p>
        <div>
          <p className="muted">{t("Fase {number} dari {total}", { number: phase.number, total: PHASES.length })}</p>
          <h1>{t(phase.name)}</h1>
        </div>
        <p>{t(phase.focus)}</p>
        <p className="muted">
          {formatDate(phase.start, t)} – {formatDate(phase.end, t)}, {t("{n} minggu", { n: length / 7 })}.{" "}
          {current
            ? t("Sekarang hari ke-{day} dari {days}.", { day: daysBetween(phase.start, today) + 1, days: length })
            : today > phase.end ? t("Sudah selesai.") : `${t("Mulai {n} hari lagi", { n: daysBetween(today, phase.start) })}.`}
        </p>
      </header>

      <div className="cols">
        <section className="section">
          <h2>{t("Progres")}</h2>
          <ul className="bars">
            <Bar label={t("Seluruh fase")} tally={tally(checks, phase.start, phase.end, today)} />
            {phase.cycles.map(({ number, start, end }) => (
              <Bar key={number} label={t("Siklus {number}", { number })} note={`${formatShort(start, t)} – ${formatShort(end, t)}`} tally={tally(checks, start, end, today)} />
            ))}
          </ul>
        </section>

        <section className="section">
          <h2>{t("Cara menjalankan")}</h2>
          <ul className="steps">
            <li>{t("Minggu 1 dan 3 berisi 4 hari latihan. Minggu 2 dan 4 berisi 5 hari latihan.")}</li>
            <li>{t("Minggu 1 di siklus {cycles} ringan, cukup 2 set.", { cycles: lightCycles.join(t(" dan ")) })}</li>
            <li>{t("Di siklus {cycles}, gerakan nomor 1 dan 2 jadi 4 set, kecuali di minggu ringan.", { cycles: heavyCycles.join(t(" dan ")) })}</li>
            <li>{t("Berhenti saat masih sanggup 1–2 kali lagi dengan gerakan rapi.")}</li>
            <li>{t("Kalau belum sanggup, pakai versi lebih mudah. Kalau semua set terasa ringan, pakai versi lebih sulit.")}</li>
          </ul>
        </section>
      </div>

      <section className="section">
        <h2>{t("Latihan di fase ini")}</h2>
        <p className="muted">
          {t("Angkanya set × jumlah, dari awal sampai akhir fase. Naiknya pelan tiap minggu. Ketuk gerakan untuk melihat gambar caranya.")}
        </p>
        <FigureLegend />
        <div className="sessions">
          {SESSIONS[phase.number - 1].map((session) => {
            const { day, weeks, target, exercises, cardio } = session;
            return (
              <article key={day + weeks} className="card section">
                <div>
                  <h3>{t(day)}: {t(target)}</h3>
                  <p className="small muted">{t(weeks === "semua minggu" ? "Setiap minggu" : `Hanya ${weeks}`)}</p>
                </div>
                <div>
                  {exercises.map(({ name, unit }, i) => {
                    const { from, to } = progression(phase.number, session, i);
                    return (
                      <details key={name} className="exercise">
                        <summary>
                          <ExerciseThumb name={name} />
                          <span>
                            {i + 1}. {t(name)}
                            <span className="small muted">{from.sets} × {from.reps} → {to.sets} × {to.reps} {t(unit)}</span>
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
                          {t("Kardio")}: {t(cardio.name).toLowerCase()}
                          <span className="small muted">{cardio.minutes[0]} → {t("{n} menit", { n: cardio.minutes[cardio.minutes.length - 1] })}</span>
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
        <h2>{t("Cek keamanan kursi dan tas")}</h2>
        <ul className="steps">
          <li>{t("Kursi harus menempel ke dinding dan tidak beroda.")}</li>
          <li>{t("Isi tas ransel mulai dari 3–5 kg. Tambah 0,5–1 kg kalau semua set terasa ringan.")}</li>
          <li>{t("Berhenti kalau ada nyeri tajam di sendi, nyeri dada, pusing, atau sesak tidak wajar.")}</li>
        </ul>
      </section>

      {next && <Link className="button plain" href={`/rencana/${next.slug}`}>{t("Fase berikutnya: {name}", { name: t(next.name) })}</Link>}
    </>
  );
}
