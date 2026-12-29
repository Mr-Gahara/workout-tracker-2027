import { KeepCurrent } from "@/components/keep-current";
import { Nav } from "@/components/nav";
import { WeighDialog } from "@/components/weigh-dialog";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { hasWeight } from "@/lib/db";
import { formatDate, isWeighDay, lockTime, todayWib } from "@/lib/plan";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireLogin();
  const time = now();
  const today = todayWib(time);
  const mustWeigh = isWeighDay(today) && !(await hasWeight(today));
  return (
    <div className="shell">
      <Nav />
      <main className="page">{children}</main>
      <KeepCurrent lockAt={lockTime(today)} serverNow={time.getTime()} />
      {mustWeigh && <WeighDialog date={today} title={`Timbang badan, Minggu ${formatDate(today)}`} />}
    </div>
  );
}
