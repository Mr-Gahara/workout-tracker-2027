import Link from "next/link";
import { saveNote } from "@/app/actions";
import { Checklist } from "@/components/checklist";
import { Countdown } from "@/components/countdown";
import { MoveList } from "@/components/move-list";
import { Nav } from "@/components/nav";
import { SaveForm } from "@/components/save-form";
import { TargetList } from "@/components/target-list";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getIntake, getNotes, getTests, getWeights } from "@/lib/db";
import { guideFor } from "@/lib/guide";
import { NOTE_MAX, targetFor } from "@/lib/input";
import { ITEM_LABEL, START, dayName, daysBetween, formatDate, lockTime, mondayOf, planFor, todayWib } from "@/lib/plan";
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

  const [checks, notes, weights, tests, intake] = await Promise.all([
    getChecks(), getNotes(), getWeights(), getTests(), getIntake(),
  ]);
  const guide = guideFor(plan);
  const muscles = plan.items
    .filter((item) => !["calisthenics", "kardio", "intake"].includes(item))
    .map((item) => ITEM_LABEL[item].toLowerCase())
    .join(", ");
  const cardio = plan.items.includes("kardio");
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
          {guide && (
            <MoveList title={`Pemanasan ${muscles}`} duration="5 menit" moves={guide.warmup}>
              Lakukan sebelum latihan, dengan gerakan pelan dan tanpa beban.
            </MoveList>
          )}
          <Checklist key={today} date={today} items={plan.items} checked={checks[today] ?? []} />
          {guide && (
            <MoveList title={`Pendinginan ${muscles}`} duration="3–5 menit" moves={guide.cooldown}>
              {cardio && "Lakukan sesudah kardio, diawali jalan pelan 1 menit. "}
              Tahan sampai terasa tertarik, bukan nyeri, sambil bernapas pelan.
            </MoveList>
          )}
          {streak > 0 && <p>Streak {streak} hari lengkap.</p>}
        </section>

        <section className="section">
          <h2>Target intake hari ini</h2>
          {intake ? (
            <>
              <TargetList target={targetFor(intake, plan)} />
              <p className="small muted">
                Tidak perlu tepat. Meleset 100 kkal atau 10 g protein tidak masalah. Kalau porsinya terasa banyak,
                bagi jadi 4–5 kali makan.
              </p>
            </>
          ) : (
            <p><Link href="/badan#data-plan">Masukkan target kalori dan protein dari plan</Link></p>
          )}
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
