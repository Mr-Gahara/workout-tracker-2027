import { Nav } from "@/components/nav";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { WeighDialog } from "@/components/weigh-dialog";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { hasWeight } from "@/lib/db";
import { formatDate, isWeighDay, todayWib } from "@/lib/plan";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireLogin();
  const today = todayWib(now());
  const mustWeigh = isWeighDay(today) && !(await hasWeight(today));
  return (
    <div className="shell">
      <Nav />
      <main className="page">{children}</main>
      <RefreshOnReturn />
      {mustWeigh && <WeighDialog date={today} title={`Timbang badan, Minggu ${formatDate(today)}`} />}
    </div>
  );
}
