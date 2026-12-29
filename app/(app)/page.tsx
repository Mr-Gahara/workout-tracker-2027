import Link from "next/link";
import { saveNote } from "@/app/actions";
import { Checklist } from "@/components/checklist";
import { Countdown } from "@/components/countdown";
import { FoodGuide } from "@/components/food-guide";
import { MealPlan } from "@/components/meal-plan";
import { MoveList } from "@/components/move-list";
import { SaveForm } from "@/components/save-form";
import { TargetList } from "@/components/target-list";
import { WorkoutList } from "@/components/workout-list";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getIntake, getNotes, getTests } from "@/lib/db";
import { guideFor } from "@/lib/guide";
import { NOTE_MAX, targetFor } from "@/lib/input";
import {
  CYCLES, ITEM_LABEL, START, dayName, daysBetween, formatDate, isMuscle, lockTime, planFor, todayWib, weekday,
} from "@/lib/plan";
import { streaks } from "@/lib/stats";
import { workoutFor } from "@/lib/workout";

export default async function TodayPage() {
  await requireLogin();
  const time = now();
  const today = todayWib(time);
  const plan = planFor(today);

  if (!plan) {
    const wait = daysBetween(today, START);
    return (
      <header className="section">
        <p className="muted">{dayName(today)}, {formatDate(today)}</p>
        <h1>{wait > 0 ? `Mulai ${wait} hari lagi` : "Tahun 2027 sudah selesai"}</h1>
        <p>
          {wait > 0
            ? "Centangan pertama terbuka otomatis pada 1 Januari 2027 pukul 00.00 WIB."
            : "Semua catatanmu tetap bisa dilihat di Progres."}
        </p>
      </header>
    );
  }

  const [checks, notes, tests, intake] = await Promise.all([getChecks(), getNotes(), getTests(), getIntake()]);
  const guide = guideFor(plan);
  const workout = workoutFor(plan);
  const muscles = plan.items.filter(isMuscle).map((item) => ITEM_LABEL[item].toLowerCase()).join(", ");
  const streak = streaks(checks, today).current;
  const needsTest = plan.week === 1 && !tests.some((row) => row.cycle === plan.cycle);
  const target = intake && targetFor(intake, plan);

  return (
    <>
      <header className="section">
        <div>
          <p className="muted">
            {plan.cycle
              ? `${CYCLES[plan.cycle - 1].phase}, siklus ${plan.cycle}, minggu ${plan.week}`
              : "Siklus 1 mulai Senin, 4 Januari"}
          </p>
          <h1>{dayName(today)}, {formatDate(today)}</h1>
          <Countdown key={today} lockAt={lockTime(today)} serverNow={time.getTime()} />
        </div>
        {plan.rest && <p>Rest day. Cukup penuhi intake.</p>}
      </header>

      <div className="cols">
        <div className="col">
          <section className="section" aria-label="Centangan hari ini">
            {workout && (
              <div className="start">
                <Link className="button" href="/latihan">Mulai workout {muscles}</Link>
                <p className="small muted">
                  Dipandu satu gerakan demi satu gerakan, lengkap dengan timer. Kalau latihan sendiri, langsung centang di bawah.
                </p>
              </div>
            )}
            <Checklist key={today} date={today} items={plan.items} checked={checks[today] ?? []} />
            {streak > 0 && <p>Streak {streak} hari lengkap.</p>}
            {needsTest && (
              <p>
                <Link href="/badan#tes">Tes awal siklus {plan.cycle} {weekday(today) === 0 ? "dijadwalkan hari ini" : "belum diisi"}</Link>
              </p>
            )}
          </section>

          {guide && workout && (
            <section className="section">
              <h2>Panduan latihan</h2>
              <MoveList
                title={`Pemanasan ${muscles}`}
                duration="5 menit"
                moves={guide.warmup}
                legend="Gambar 1 dan 2 dilakukan bergantian. Panah hijau menunjukkan arah gerak."
              >
                Lakukan sebelum latihan, dengan gerakan pelan dan tanpa beban.
              </MoveList>
              <WorkoutList title={`Gerakan ${muscles}`} workout={workout} />
              <MoveList
                title={`Pendinginan ${muscles}`}
                duration="3–5 menit"
                moves={guide.cooldown}
                legend="Bagian oranye adalah otot yang harus terasa tertarik. Panah hijau menunjukkan arah tarikan."
              >
                {plan.items.includes("kardio") && "Lakukan sesudah kardio, diawali jalan pelan 1 menit. "}
                Tahan sampai terasa tertarik, bukan nyeri, sambil bernapas pelan.
              </MoveList>
            </section>
          )}

          <section className="section">
            <SaveForm key={today} action={saveNote.bind(null, today)} button="Simpan catatan">
              <label className="field">
                Catatan hari ini (boleh kosong)
                <textarea name="note" rows={2} maxLength={NOTE_MAX} defaultValue={notes[today] ?? ""} />
              </label>
            </SaveForm>
          </section>
        </div>

        <section className="section">
          <h2>Target intake hari ini</h2>
          {target ? (
            <>
              <TargetList target={target} />
              <MealPlan key={today} target={target} seed={daysBetween(START, today)} />
              <FoodGuide target={target} />
            </>
          ) : (
            <p><Link href="/badan#data-plan">Masukkan target kalori dan protein dari plan</Link></p>
          )}
        </section>
      </div>
    </>
  );
}
