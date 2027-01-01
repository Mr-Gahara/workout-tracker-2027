import Link from "next/link";
import { Bar } from "@/components/bar";
import { Calendar } from "@/components/calendar";
import { IntakeReport } from "@/components/intake-report";
import { Periods } from "@/components/periods";
import { Tabs } from "@/components/tabs";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getDiet, getEntries, getIntake, getMeals, getNotes } from "@/lib/db";
import { isFasting } from "@/lib/diet";
import { intakeWeek } from "@/lib/intake";
import { ITEM_LABEL, START, todayWib } from "@/lib/plan";
import { getT } from "@/lib/preferences";
import { itemTallies, monthlyPeriods, overallTally, percent, streaks, weeklyPeriods } from "@/lib/stats";
import { openTestFirst } from "@/lib/test-week";

export default async function ProgressPage() {
  await requireLogin();
  await openTestFirst();
  const t = await getT();
  const today = todayWib(now());
  const [checks, notes, intake, diet, meals, entries] = await Promise.all([getChecks(), getNotes(), getIntake(), getDiet(), getMeals(), getEntries()]);
  const { current, best } = streaks(checks, today);
  const overall = percent(overallTally(checks, today));

  return (
    <>
      <h1>{t("Progres")}</h1>
      <Tabs tabs={[
        { id: "grafik", label: "Grafik", content: <>
        <dl className="figures">
          <div><dt>{t("Streak (hari)")}</dt><dd>{current}</dd></div>
          <div><dt>{t("Terpanjang")}</dt><dd>{best}</dd></div>
          <div><dt>{t("Total selesai")}</dt><dd>{overall === null ? "–" : `${overall}%`}</dd></div>
        </dl>

        <div className="cols">
          <section className="section">
            <h2>{t("Mingguan dan bulanan")}</h2>
            {today < START ? (
              <p className="muted">{t("Grafik muncul mulai 1 Januari 2027.")}</p>
            ) : (
              <Periods
                key={today}
                weekly={weeklyPeriods(checks, today, t)}
                monthly={monthlyPeriods(checks, today, t)}
                checks={checks}
                today={today}
              />
            )}
          </section>

          <section className="section">
            <h2>{t("Seberapa sering selesai")}</h2>
            <p className="muted">{t("Dihitung sejak 1 Januari.")}</p>
            <ul className="bars">
              {itemTallies(checks, today).map(({ item, ...tally }) => (
                <Bar key={item} label={t(ITEM_LABEL[item])} note={tally.total ? t("{done} dari {total}", { done: tally.done, total: tally.total }) : undefined} tally={tally} />
              ))}
            </ul>
            <Link className="button plain" href="/rencana?tab=fase">{t("Lihat progres per fase dan siklus")}</Link>
          </section>
        </div>
        </> },
        { id: "intake", label: "Intake", content: today < START
          ? <p className="muted">{t("Grafik muncul mulai 1 Januari 2027.")}</p>
          : intake
            ? <IntakeReport week={intakeWeek({ intake, diet, meals, entries, checks }, today)} today={today} fasting={isFasting(diet, today)} t={t} />
            : <p><Link href="/badan?tab=data">{t("Masukkan target kalori dan protein dari plan")}</Link></p> },
        { id: "kalender", label: "Kalender", content: <>
        <section className="section">
          <h2>{t("Kalender")}</h2>
          <p className="muted">{t("Ketuk tanggal untuk melihat jadwal, target intake, dan hasilnya.")}</p>
          <Calendar checks={checks} notes={notes} intake={intake} diet={diet} meals={meals} entries={entries} today={today} />
        </section>

        <section className="actions">
          <a className="button plain" href="/unduh" download>{t("Unduh semua data (CSV)")}</a>
        </section>
        </> },
      ]} />
    </>
  );
}
