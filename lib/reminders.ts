// Isi dan jam pengingat. Penjadwalnya ada di vercel.json.

import { isFasting, mealCount, slotsAt, mealNames, type Diet, type Meals } from "./diet.ts";
import type { Translate } from "./i18n.ts";
import { mealTimes } from "./meals.ts";
import { ITEM_LABEL, isMuscle, isTestDeadline, isWeighDay, openTest, planFor, todayWib, weekday, type ItemId } from "./plan.ts";

export const REMINDER_KINDS = ["makan", "latihan", "badan", "rekap"] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

const MORNING = "06.30";
const RECAP = "21.30";
/** Semua jam yang dibutuhkan, untuk dicocokkan dengan vercel.json. */
export const REMINDER_TIMES = [...new Set([MORNING, RECAP, ...mealTimes(false), ...mealTimes(true)])].sort();

/** Penjadwal Vercel gratis bisa telat sampai 15 menit, jadi dijalankan 15 menit lebih awal. */
export const LEAD_MINUTES = 15;
const MINUTE = 60_000;
/** Lewat dari ini pengingatnya sudah tidak berguna. */
const MAX_LATE = 60 * MINUTE;

/** Tanggal dan jam yang diingatkan, atau null kalau sudah terlalu lama lewat. */
export function reminderSlot(scheduledAt: Date, now: Date): { date: string; time: string } | null {
  const late = now.getTime() - scheduledAt.getTime();
  // Ditulis begini supaya tanggal yang tidak terbaca (NaN) juga ditolak.
  if (!(late <= MAX_LATE)) return null;
  const at = new Date(scheduledAt.getTime() + LEAD_MINUTES * MINUTE);
  const date = todayWib(at);
  if (date !== todayWib(now)) return null;
  const time = new Date(at.getTime() + 7 * 60 * MINUTE).toISOString().slice(11, 16).replace(":", ".");
  return { date, time };
}

export type ReminderState = {
  date: string;
  diet: Diet;
  meals: Meals;
  /** Yang sudah dicentang hari itu. */
  checked: ItemId[];
  weighed: boolean;
  tested: boolean;
  kinds: readonly ReminderKind[];
};
/** `tag` membuat notifikasi yang sama saling menggantikan, bukan menumpuk. */
export type Reminder = { title: string; body: string; url: string; tag: string };

/** Pengingat untuk jam ini. Yang sudah dikerjakan tidak diingatkan lagi. */
export function remindersAt(time: string, state: ReminderState, t: Translate): Reminder[] {
  const { date, diet, meals, checked, weighed, tested, kinds } = state;
  const plan = planFor(date);
  if (!plan) return [];
  const fasting = isFasting(diet, date);
  const missing = plan.items.filter((item) => !checked.includes(item));
  const needsWeight = isWeighDay(date) && !weighed;
  const cycle = tested ? null : openTest(date);
  const names = (items: ItemId[]) => items.map((item) => t(ITEM_LABEL[item]).toLowerCase()).join(", ");
  const found: Reminder[] = [];

  // Saat puasa, timbangnya sebelum sahur.
  if (kinds.includes("badan") && needsWeight && time === (fasting ? mealTimes(true)[0] : MORNING)) {
    found.push({
      title: t("Timbang badan dulu"),
      body: t(fasting ? "Sesudah bangun dan buang air, sebelum sahur." : "Sesudah bangun dan buang air, sebelum makan atau minum."),
      url: "/", tag: "timbang",
    });
  }

  if (time === MORNING) {
    const training = missing.filter((item) => item !== "intake");
    if (kinds.includes("latihan") && training.length > 0) {
      const muscles = training.filter(isMuscle);
      const cardioToo = muscles.length > 0 && muscles.length < training.length;
      found.push({
        title: t("Hari ini latihan {names}", { names: names(muscles.length > 0 ? muscles : training) }),
        body: t(cardioToo
          ? "Ada kardio juga. Kerjakan kapan saja sebelum pukul 00.00."
          : "Kerjakan kapan saja sebelum pukul 00.00."),
        url: "/?tab=latihan", tag: "latihan",
      });
    }
    if (kinds.includes("badan") && cycle !== null && (weekday(date) === 0 || isTestDeadline(date))) {
      found.push({
        title: t(isTestDeadline(date) ? "Hari terakhir tes awal siklus {cycle}" : "Tes awal siklus {cycle} sudah dibuka", { cycle }),
        body: t("Butuh sekitar 15 menit, sebelum latihan."),
        url: "/tes", tag: "tes",
      });
    }
  }

  if (kinds.includes("makan") && missing.includes("intake")) {
    const times = mealTimes(fasting);
    const slots = slotsAt(diet, date).toSorted((a, b) => times[a].localeCompare(times[b]));
    const slot = slots.find((id) => times[id] === time);
    if (slot !== undefined && !meals[date]?.includes(slot)) {
      found.push({
        title: t("Makan {i}: {name}", { i: slots.indexOf(slot) + 1, name: t(mealNames(fasting)[slot]).toLowerCase() }),
        body: t("Sekitar pukul {time}, makan {i} dari {total}. Ketuk untuk melihat menunya.", { time, i: slots.indexOf(slot) + 1, total: mealCount(diet, date) }),
        url: "/?tab=makan", tag: "makan",
      });
    }
  }

  if (kinds.includes("rekap") && time === RECAP) {
    const left = [
      missing.length > 0 && names(missing),
      needsWeight && t("timbang badan"),
      cycle !== null && isTestDeadline(date) && t("tes awal siklus"),
    ].filter(Boolean).join(", ");
    if (left) {
      found.push({
        title: t("Hari ini belum lengkap"),
        body: t("Belum: {names}. Terkunci pukul 00.00 WIB.", { names: left }),
        url: "/", tag: "rekap",
      });
    }
  }
  return found;
}
