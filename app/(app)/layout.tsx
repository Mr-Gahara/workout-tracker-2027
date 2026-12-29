import { KeepCurrent } from "@/components/keep-current";
import { Nav } from "@/components/nav";
import { Settings } from "@/components/settings";
import { WeighDialog } from "@/components/weigh-dialog";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { hasWeight } from "@/lib/db";
import { fullDate, isWeighDay, lockTime, todayWib } from "@/lib/plan";
import { getT } from "@/lib/preferences";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireLogin();
  const t = await getT();
  const time = now();
  const today = todayWib(time);
  const mustWeigh = isWeighDay(today) && !(await hasWeight(today));
  return (
    <div className="shell">
      <Nav />
      <div className="content">
        <div className="top"><Settings /></div>
        <main className="page">{children}</main>
      </div>
      <KeepCurrent lockAt={lockTime(today)} serverNow={time.getTime()} />
      {mustWeigh && <WeighDialog date={today} title={t("Timbang badan, {date}", { date: fullDate(today, t) })} />}
    </div>
  );
}
