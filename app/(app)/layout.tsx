import { KeepCurrent } from "@/components/keep-current";
import { Nav } from "@/components/nav";
import { Settings } from "@/components/settings";
import { TestDialog } from "@/components/test-dialog";
import { WeighDialog } from "@/components/weigh-dialog";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { hasTest, hasWeight } from "@/lib/db";
import { isTestDeadline, isWeighDay, lockTime, openTest, todayWib } from "@/lib/plan";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireLogin();
  const time = now();
  const today = todayWib(time);
  const mustWeigh = isWeighDay(today) && !(await hasWeight(today));
  const cycle = openTest(today);
  const needsTest = cycle !== null && !(await hasTest(cycle));
  return (
    <div className="shell">
      <Nav />
      <div className="content">
        <div className="top"><Settings /></div>
        <main className="page">{children}</main>
      </div>
      <KeepCurrent lockAt={lockTime(today)} serverNow={time.getTime()} />
      {/* Bergantian: timbang dulu, lalu tes. */}
      {mustWeigh && <WeighDialog date={today} />}
      {!mustWeigh && needsTest && <TestDialog key={today} cycle={cycle} mustFill={isTestDeadline(today)} />}
    </div>
  );
}
