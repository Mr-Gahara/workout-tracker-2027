import "server-only";
import { generateVAPIDKeys, sendNotification } from "web-push";
import { deleteSubscription, getVapid, type Subscription } from "./db.ts";
import type { Reminder } from "./reminders.ts";

/** Alamat pengirim yang diminta layanan push. Sengaja alamat web, bukan email. */
const SUBJECT = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "example.com"}`;

/** Kuncinya dibuat sekali dan disimpan di database, jadi tidak perlu diatur di Vercel. */
export const vapidKeys = () => getVapid(generateVAPIDKeys);

/** `ttl` dalam detik: sesudah itu HP yang baru online tidak menerima pengingat basi. */
export async function push({ endpoint, p256dh, auth }: Subscription, reminder: Reminder, ttl: number): Promise<boolean> {
  try {
    await sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify(reminder), {
      vapidDetails: { subject: SUBJECT, ...(await vapidKeys()) },
      TTL: ttl,
      urgency: "high",
      timeout: 10_000,
    });
    return true;
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    // Izinnya sudah dicabut atau aplikasinya dihapus dari HP.
    if (status === 404 || status === 410) await deleteSubscription(endpoint);
    console.error("Notifikasi gagal dikirim:", status ?? (error as Error).message);
    return false;
  }
}
