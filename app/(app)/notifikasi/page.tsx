import type { Metadata } from "next";
import { NotificationSwitch, ReminderList } from "@/components/notifications";
import { requireLogin } from "@/lib/auth";
import { getReminderKinds } from "@/lib/db";
import { getT } from "@/lib/preferences";
import { vapidKeys } from "@/lib/push";
import { openTestFirst } from "@/lib/test-week";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Notifikasi") };
}

export default async function NotificationPage() {
  await requireLogin();
  await openTestFirst();
  const t = await getT();
  const [{ publicKey }, kinds] = await Promise.all([vapidKeys(), getReminderKinds()]);
  return (
    <>
      <header className="section">
        <h1>{t("Notifikasi")}</h1>
        <p>{t("Pengingat masuk ke HP walaupun aplikasinya tertutup. Yang sudah dicentang tidak diingatkan lagi.")}</p>
      </header>
      <NotificationSwitch publicKey={publicKey} />
      <section className="section">
        <h2>{t("Yang diingatkan")}</h2>
        <ReminderList kinds={kinds} />
        <p className="small muted">{t("Jamnya bisa bergeser sekitar 15 menit. Kalau sering telat atau tidak muncul, matikan penghemat baterai untuk Chrome di setelan HP.")}</p>
      </section>
    </>
  );
}
