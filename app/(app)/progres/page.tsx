import Link from "next/link";
import { logout } from "@/app/actions";
import { Bar } from "@/components/bar";
import { Calendar } from "@/components/calendar";
import { Nav } from "@/components/nav";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { getChecks, getIntake, getNotes } from "@/lib/db";
import { ITEM_LABEL, todayWib } from "@/lib/plan";
import { itemTallies, overallTally, percent, streaks } from "@/lib/stats";

export default async function ProgressPage() {
  await requireLogin();
  const today = todayWib(now());
  const [checks, notes, intake] = await Promise.all([getChecks(), getNotes(), getIntake()]);
  const { current, best } = streaks(checks, today);
  const overall = percent(overallTally(checks, today));

  return (
    <>
      <main className="page">
        <h1>Progres</h1>
        <dl className="figures">
          <div><dt>Streak (hari)</dt><dd>{current}</dd></div>
          <div><dt>Terpanjang</dt><dd>{best}</dd></div>
          <div><dt>Total selesai</dt><dd>{overall === null ? "–" : `${overall}%`}</dd></div>
        </dl>

        <section className="section">
          <h2>Kalender</h2>
          <p className="muted">Ketuk tanggal untuk melihat jadwal, target intake, dan hasilnya.</p>
          <Calendar checks={checks} notes={notes} intake={intake} today={today} />
        </section>

        <section className="section">
          <h2>Seberapa sering selesai</h2>
          <ul className="bars">
            {itemTallies(checks, today).map(({ item, ...tally }) => (
              <Bar key={item} label={ITEM_LABEL[item]} note={tally.total ? `${tally.done} dari ${tally.total}` : undefined} tally={tally} />
            ))}
          </ul>
        </section>

        <p><Link href="/rencana">Lihat progres per fase dan siklus</Link></p>

        <section className="actions">
          <a className="button plain" href="/unduh" download>Unduh semua data (CSV)</a>
          <form action={logout}><button className="button plain">Keluar</button></form>
        </section>
      </main>
      <Nav current="/progres" />
    </>
  );
}
