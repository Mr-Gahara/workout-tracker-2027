"use server";

import { revalidatePath } from "next/cache";
import type { Result } from "@/app/actions";
import { requireLogin } from "@/lib/auth";
import * as db from "@/lib/db";
import { getPreferences, getT } from "@/lib/preferences";
import { push } from "@/lib/push";
import { REMINDER_KINDS, type ReminderKind } from "@/lib/reminders";

const isKey = (value: unknown): value is string => typeof value === "string" && /^[\w-]{16,200}=*$/.test(value);

/** Mendaftarkan HP ini, atau memperbarui bahasanya kalau sudah terdaftar. */
export async function saveSubscription({ endpoint, keys }: PushSubscriptionJSON): Promise<Result> {
  await requireLogin();
  const { lang } = await getPreferences();
  const t = await getT();
  if (!endpoint || endpoint.length > 1000 || !URL.canParse(endpoint) || new URL(endpoint).protocol !== "https:" || !isKey(keys?.p256dh) || !isKey(keys?.auth)) {
    return { ok: false, message: t("Notifikasi belum bisa dinyalakan. Coba lagi.") };
  }
  await db.saveSubscription({ endpoint, p256dh: keys.p256dh, auth: keys.auth, lang });
  return { ok: true, message: t("Notifikasi menyala di perangkat ini.") };
}

export async function removeSubscription(endpoint: string) {
  await requireLogin();
  await db.deleteSubscription(endpoint);
}

export async function sendTestNotification(endpoint: string): Promise<Result> {
  await requireLogin();
  const t = await getT();
  const subscription = (await db.getSubscriptions()).find((row) => row.endpoint === endpoint);
  const reminder = { title: t("Notifikasi percobaan"), body: t("Kalau ini muncul, pengingatnya sudah siap."), url: "/notifikasi", tag: "percobaan" };
  if (!subscription || !(await push(subscription, reminder, 60))) {
    return { ok: false, message: t("Gagal terkirim. Matikan lalu nyalakan lagi notifikasinya.") };
  }
  return { ok: true, message: t("Terkirim. Notifikasinya muncul sebentar lagi.") };
}

export async function toggleReminder(kind: ReminderKind, on: boolean): Promise<Result> {
  await requireLogin();
  const current = await db.getReminderKinds();
  await db.setReminderKinds(REMINDER_KINDS.filter((other) => (other === kind ? on === true : current.includes(other))));
  revalidatePath("/notifikasi");
  return { ok: true, message: "" };
}
