import Link from "next/link";
import { saveNote } from "@/app/actions";
import { Checklist } from "@/components/checklist";
import { Countdown } from "@/components/countdown";
import { Nav } from "@/components/nav";
import { SaveForm } from "@/components/save-form";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getNotes, getTests, getWeights } from "@/lib/db";
import { NOTE_MAX } from "@/lib/input";
import { START, dayName, daysBetween, formatDate, lockTime, mondayOf, planFor, todayWib } from "@/lib/plan";
import { streaks } from "@/lib/stats";

export default async function TodayPage() {
  await requireLogin();
  const time = now();
  const today = todayWib(time);
  const plan = planFor(today);

  if (!plan) {
    const wait = daysBetween(today, START);
    return (
      <>
        <main className="page">
          <header className="section">
            <p className="muted">{dayName(today)}, {formatDate(today)}</p>
            <h1>{wait > 0 ? `Mulai ${wait} hari lagi` : "Tahun 2027 sudah selesai"}</h1>
            <p>
              {wait > 0
                ? "Centangan pertama terbuka otomatis pada 1 Januari 2027 pukul 00.00 WIB."
                : "Semua catatanmu tetap bisa dilihat di Progres."}
            </p>
          </header>
        </main>
        <Nav current="/" />
      </>
    );
  }

  const [checks, notes, weights, tests] = await Promise.all([getChecks(), getNotes(), getWeights(), getTests()]);
  const streak = streaks(checks, today).current;
  const needsWeight = !weights.some((row) => row.week === mondayOf(today));
  const needsTest = plan.week === 1 && !tests.some((row) => row.cycle === plan.cycle);

  return (
    <>
      <main className="page">
        <header className="section">
          <div>
            <p className="muted">
              {plan.cycle ? `Siklus ${plan.cycle}, minggu ${plan.week}` : "Siklus 1 mulai Senin, 4 Januari"}
            </p>
            <h1>{dayName(today)}, {formatDate(today)}</h1>
            <Countdown key={today} lockAt={lockTime(today)} serverNow={time.getTime()} />
          </div>
          {plan.rest && <p>Rest day. Cukup penuhi intake.</p>}
        </header>

        <section className="section" aria-label="Centangan hari ini">
          <Checklist key={today} date={today} items={plan.items} checked={checks[today] ?? []} />
          {streak > 0 && <p>Streak {streak} hari lengkap.</p>}
        </section>

        {(needsWeight || needsTest) && (
          <p>
            <Link href="/badan">
              Belum diisi: {[needsWeight && "berat minggu ini", needsTest && "tes awal siklus"].filter(Boolean).join(" dan ")}
            </Link>
          </p>
        )}

        <section className="section">
          <SaveForm key={today} action={saveNote.bind(null, today)} button="Simpan catatan">
            <label className="field">
              Catatan hari ini (boleh kosong)
              <textarea name="note" rows={2} maxLength={NOTE_MAX} defaultValue={notes[today] ?? ""} />
            </label>
          </SaveForm>
        </section>
      </main>
      <Nav current="/" />
    </>
  );
}
