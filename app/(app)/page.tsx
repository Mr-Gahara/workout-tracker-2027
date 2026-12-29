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
  CYCLES, ITEM_LABEL, START, daysBetween, fullDate, isMuscle, lockTime, planFor, todayWib, weekday,
} from "@/lib/plan";
import { getT } from "@/lib/preferences";
import { streaks } from "@/lib/stats";
import { workoutFor } from "@/lib/workout";

export default async function TodayPage() {
  await requireLogin();
  const t = await getT();
  const time = now();
  const today = todayWib(time);
  const plan = planFor(today);

  if (!plan) {
    const wait = daysBetween(today, START);
    return (
      <header className="section">
        <p className="muted">{fullDate(today, t)}</p>
        <h1>{wait > 0 ? t("Mulai {n} hari lagi", { n: wait }) : t("Tahun 2027 sudah selesai")}</h1>
        <p>
          {t(wait > 0
            ? "Centangan pertama terbuka otomatis pada 1 Januari 2027 pukul 00.00 WIB."
            : "Semua catatanmu tetap bisa dilihat di Progres.")}
        </p>
      </header>
    );
  }

  const [checks, notes, tests, intake] = await Promise.all([getChecks(), getNotes(), getTests(), getIntake()]);
  const guide = guideFor(plan);
  const workout = workoutFor(plan);
  const muscles = plan.items.filter(isMuscle).map((item) => t(ITEM_LABEL[item]).toLowerCase()).join(", ");
  const streak = streaks(checks, today).current;
  const needsTest = plan.week === 1 && !tests.some((row) => row.cycle === plan.cycle);
  const target = intake && targetFor(intake, plan);

  return (
    <>
      <header className="section">
        <div>
          <p className="muted">
            {plan.cycle
              ? `${t(CYCLES[plan.cycle - 1].phase)}${t(", siklus {cycle}, minggu {week}", { cycle: plan.cycle, week: plan.week! })}`
              : t("Siklus 1 mulai Senin, 4 Januari")}
          </p>
          <h1>{fullDate(today, t)}</h1>
          <Countdown key={today} lockAt={lockTime(today)} serverNow={time.getTime()} />
        </div>
        {plan.rest && <p>{t("Rest day. Cukup penuhi intake.")}</p>}
      </header>

      <div className="cols">
        <div className="col">
          <section className="section" aria-label={t("Centangan hari ini")}>
            {workout && (
              <div className="start">
                <Link className="button" href="/latihan">{t("Mulai workout {names}", { names: muscles })}</Link>
                <p className="small muted">
                  {t("Dipandu satu gerakan demi satu gerakan, lengkap dengan timer. Kalau latihan sendiri, langsung centang di bawah.")}
                </p>
              </div>
            )}
            <Checklist key={today} date={today} items={plan.items} checked={checks[today] ?? []} />
            {streak > 0 && <p>{t("Streak {n} hari lengkap.", { n: streak })}</p>}
            {needsTest && (
              <p>
                <Link href="/badan#tes">{t(weekday(today) === 0 ? "Tes awal siklus {cycle} dijadwalkan hari ini" : "Tes awal siklus {cycle} belum diisi", { cycle: plan.cycle! })}</Link>
              </p>
            )}
          </section>

          {guide && workout && (
            <section className="section">
              <h2>{t("Panduan latihan")}</h2>
              <MoveList
                title={t("Pemanasan {names}", { names: muscles })}
                duration={t("{n} menit", { n: 5 })}
                moves={guide.warmup}
                legend={t("Setiap gerakan terlihat dari dua sudut.")}
              >
                {t("Lakukan sebelum latihan, dengan gerakan pelan dan tanpa beban.")}
              </MoveList>
              <WorkoutList title={t("Gerakan {names}", { names: muscles })} workout={workout} />
              <MoveList
                title={t("Pendinginan {names}", { names: muscles })}
                duration={t("{n} menit", { n: "3–5" })}
                moves={guide.cooldown}
                legend={t("Bagian oranye adalah otot yang harus terasa tertarik.")}
              >
                {plan.items.includes("kardio") && `${t("Lakukan sesudah kardio, diawali jalan pelan 1 menit.")} `}
                {t("Tahan sampai terasa tertarik, bukan nyeri, sambil bernapas pelan.")}
              </MoveList>
            </section>
          )}

          <section className="section">
            <SaveForm key={today} action={saveNote.bind(null, today)} button={t("Simpan catatan")}>
              <label className="field">
                {t("Catatan hari ini (boleh kosong)")}
                <textarea name="note" rows={2} maxLength={NOTE_MAX} defaultValue={notes[today] ?? ""} />
              </label>
            </SaveForm>
          </section>
        </div>

        <section className="section">
          <h2>{t("Target intake hari ini")}</h2>
          {target ? (
            <>
              <TargetList target={target} />
              <MealPlan key={today} target={target} seed={daysBetween(START, today)} />
              <FoodGuide target={target} />
            </>
          ) : (
            <p><Link href="/badan#data-plan">{t("Masukkan target kalori dan protein dari plan")}</Link></p>
          )}
        </section>
      </div>
    </>
  );
}
