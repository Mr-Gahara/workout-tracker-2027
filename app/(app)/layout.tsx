import { KeepCurrent } from "@/components/keep-current";
import { MenuButton, Sidebar } from "@/components/nav";
import { Settings } from "@/components/settings";
import { WeighDialog } from "@/components/weigh-dialog";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { hasWeight } from "@/lib/db";
import { isWeighDay, lockTime, todayWib } from "@/lib/plan";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireLogin();
  const time = now();
  const today = todayWib(time);
  const mustWeigh = isWeighDay(today) && !(await hasWeight(today));
  return (
    <div className="shell">
      <Sidebar />
      <div className="content">
        <div className="top"><MenuButton /><Settings /></div>
        <main className="page">{children}</main>
      </div>
      <KeepCurrent lockAt={lockTime(today)} serverNow={time.getTime()} />
      {mustWeigh && <WeighDialog date={today} />}
    </div>
  );
}
