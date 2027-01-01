import Link from "next/link";
import { Bar } from "@/components/bar";
import { IntakeHistory } from "@/components/intake-history";
import { ExtraFood, gapText } from "@/components/intake-tips";
import { Rich } from "@/components/lang";
import { mealNames } from "@/lib/diet";
import { decimal, type Translate } from "@/lib/i18n";
import { NUTRIENTS } from "@/lib/input";
import { ENOUGH_DAYS, average, isRecorded, percentOf, type Habit, type IntakeDay, type intakeWeek } from "@/lib/intake";

type Props = { week: ReturnType<typeof intakeWeek>; today: string; fasting: boolean; t: Translate };

/** Perbandingan intake, grafik harian, pola makan, dan sarannya. */
export function IntakeReport({ week: { days, week, before, yesterday, slots, streak, today: current, recorded, met, habits }, today, fasting, t }: Props) {
  const whole = (value: number, i: number) => decimal(i === 5 ? Math.round(value * 10) / 10 : Math.round(value), t);
  const cell = (day: IntakeDay | null, i: number) => {
    const value = day?.total[i];
    return value == null || !day ? <td>–</td> : <td>{decimal(value, t)}<span className="share">{percentOf(day, i)}%</span></td>;
  };
  const trend = NUTRIENTS.slice(0, 2).flatMap(({ label }, i) => {
    const [now, last] = [average(week, i), average(before, i)];
    return now && last ? [{ label: t(label), now: now.percent, change: now.percent - last.percent }] : [];
  });
  const gap = yesterday && isRecorded(yesterday) && !yesterday.met ? Math.round(yesterday.target[0] - yesterday.total[0]!) : 0;

  return (
    <>
      <dl className="figures">
        <div><dt>{t("Target tercapai")}</dt><dd>{week.length === 0 ? "–" : `${met}/${week.length}`}</dd></div>
        <div><dt>{t("Hari tercatat")}</dt><dd>{week.length === 0 ? "–" : `${recorded}/${week.length}`}</dd></div>
        <div><dt>{t("Beruntun (hari)")}</dt><dd>{streak}</dd></div>
      </dl>
      <div className="cols">
        <div className="col">
          <section className="section">
            <h2>{t("Dibanding sebelumnya")}</h2>
            <div className="scroll">
              <table className="compare">
                <thead><tr><th /><th>{t("Hari ini")}</th><th>{t("Kemarin")}</th><th>{t("Rata-rata 7 hari")}</th></tr></thead>
                <tbody>
                  {NUTRIENTS.map(({ name, label, unit }, i) => {
                    const mean = average(week, i);
                    return (
                      <tr key={name}>
                        <td>{t(label)}<span className="share">{t(unit)}</span></td>
                        {cell(current, i)}
                        {cell(yesterday, i)}
                        {mean ? <td>{whole(mean.value, i)}<span className="share">{mean.percent}%</span></td> : <td>–</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {trend.map(({ label, now, change }) => (
              <p key={label}>
                {t(change === 0
                  ? "{label} 7 hari terakhir rata-rata {now}% dari target, sama dengan 7 hari sebelumnya."
                  : change > 0
                    ? "{label} 7 hari terakhir rata-rata {now}% dari target, naik {points} poin dari 7 hari sebelumnya."
                    : "{label} 7 hari terakhir rata-rata {now}% dari target, turun {points} poin dari 7 hari sebelumnya.", { label, now, points: Math.abs(change) })}
              </p>
            ))}
            <p className="small muted">{t("Persennya dibanding target hari itu. Rata-rata tidak termasuk hari ini dan hari yang tidak dicatat. Serat dan air hanya dari isian manual.")}</p>
          </section>

          <section className="section">
            <h2>{t("Saran pola makan")}</h2>
            {gap > 100 && <p>{t("Kemarin kurang {kcal} kkal. Tidak perlu dibalas hari ini, cukup kembali ke porsi biasa.", { kcal: gap })}</p>}
            {habits === null
              ? <p className="muted">{t("Saran muncul setelah ada {n} hari yang makannya dicatat. Centang atau isi tiap makan di Hari ini, tab Makan.", { n: ENOUGH_DAYS })}</p>
              : habits.length === 0
                ? <p>{t("Pola makanmu seminggu ini terjaga. Pertahankan jam dan porsinya.")}</p>
                : <ul className="foods">{habits.map((habit) => <li key={habit.kind}><HabitTip habit={habit} fasting={fasting} t={t} /></li>)}</ul>}
            <p className="small muted">{t("Target kalorinya sendiri hanya diubah dari hasil timbang, lihat saran kalori di Badan.")}</p>
          </section>
        </div>

        <div className="col">
          <section className="section">
            <h2>{t("Progres harian")}</h2>
            <IntakeHistory key={today} days={days} today={today} />
          </section>
          {recorded > 0 && (
            <section className="section">
              <h2>{t("Keteraturan makan")}</h2>
              <p className="muted">{t("Dari hari yang dicatat dalam 7 hari terakhir.")}</p>
              <ul className="bars">
                {slots.map(({ slot, done, total }) => (
                  <Bar key={slot} label={t(mealNames(fasting)[slot])} note={total ? t("{done} dari {total}", { done, total }) : undefined} tally={{ done, total }} />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function HabitTip({ habit, fasting, t }: { habit: Habit; fasting: boolean; t: Translate }) {
  switch (habit.kind) {
    case "terlewat":
      return (
        <p>
          <Rich text={t("**{meal} paling sering terlewat, {times} kali.** Siapkan dari malam sebelumnya atau ganti yang praktis, misalnya telur rebus dan pisang. Kalau memang tidak sempat, kurangi jumlah makannya supaya porsinya dibagi ulang.", { meal: t(mealNames(fasting)[habit.slot]), times: habit.times })} />{" "}
          <Link href="/?tab=makan">{t("Atur jumlah makan")}</Link>
        </p>
      );
    case "kurang":
      return (
        <>
          <p><Rich text={t("**Porsinya masih kurang**, rata-rata {gap} per hari. Makannya sudah rutin, jadi tambah sedikit tiap hari, dibagi ke makan yang paling gampang:", { gap: gapText(habit, t) })} /></p>
          <ExtraFood extra={habit.extra} t={t} />
        </>
      );
    case "lebih":
      return <p><Rich text={t("**Rata-rata lebih {kcal} kkal per hari.** Kurangi gorengan, minuman manis, dan camilan dulu. Protein dan jumlah makannya tetap.", { kcal: habit.kcal })} /></p>;
    case "naik-turun":
      return <p><Rich text={t("**Porsinya naik turun jauh**, dari {low}% sampai {high}% dari target. Makan di jam yang sama dengan porsi mirip tiap hari lebih gampang dijaga daripada sesekali banyak.", { low: habit.low, high: habit.high })} /></p>;
    case "air":
      return <p><Rich text={t("**Minumnya baru {percent}% dari target.** Taruh botol di dekatmu, dan minum 1 gelas tiap selesai makan.", { percent: habit.percent })} /></p>;
    case "serat":
      return <p><Rich text={t("**Seratnya baru {percent}% dari target.** Tambah 1 gelas sayur matang di makan besar dan 1 buah untuk camilan.", { percent: habit.percent })} /></p>;
  }
}
