import { now } from "@/lib/clock";
import { claimReminder, getChecks, getDiet, getMeals, getReminderKinds, getSubscriptions, hasTest, hasWeight } from "@/lib/db";
import { translator } from "@/lib/i18n";
import { lockTime, openTest } from "@/lib/plan";
import { push } from "@/lib/push";
import { remindersAt, reminderSlot } from "@/lib/reminders";

const MAX_TTL = 2 * 60 * 60;

/** Dijalankan penjadwal Vercel. Di sana tidak punya alamat publik karena trigger di vercel.json. */
export async function POST(request: Request) {
  const time = now();
  const slot = reminderSlot(new Date(request.headers.get("ce-vssscheduledat") ?? ""), time);
  const subscriptions = slot ? await getSubscriptions() : [];
  if (!slot || subscriptions.length === 0) return new Response(null, { status: 200 });

  const { date } = slot;
  const cycle = openTest(date);
  const [diet, meals, checks, weighed, tested, kinds] = await Promise.all([
    getDiet(), getMeals(), getChecks(), hasWeight(date), cycle === null ? false : hasTest(cycle), getReminderKinds(),
  ]);
  const state = { date, diet, meals, checked: checks[date] ?? [], weighed, tested, kinds };
  const ttl = Math.min(MAX_TTL, Math.floor((lockTime(date) - time.getTime()) / 1000));

  await Promise.all(subscriptions.map(async (subscription) => {
    for (const reminder of remindersAt(slot.time, state, translator(subscription.lang))) {
      // Penjadwal bisa menjalankan jadwal yang sama dua kali.
      if (await claimReminder(date, `${slot.time} ${reminder.tag}`, subscription.endpoint)) await push(subscription, reminder, ttl);
    }
  }));
  return new Response(null, { status: 200 });
}
