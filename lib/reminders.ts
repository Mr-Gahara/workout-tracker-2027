// Isi dan jam pengingat. Penjadwalnya ada di vercel.json.

import { isFasting, slotsAt, mealNames, type Diet, type Meals } from "./diet.ts";
import type { Translate } from "./i18n.ts";
import { mealTimes } from "./meals.ts";
import { ITEM_LABEL, isTestDeadline, isWeighDay, openTest, planFor, todayWib, type ItemId } from "./plan.ts";

export const REMINDER_KINDS = ["makan", "latihan", "badan"] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

const MORNING = "06.30";
/** Latihan, timbang, dan tes diulang di siang dan sore selama belum dikerjakan. */
const DAYTIME = [MORNING, "12.30", "16.30"];
/** Pengingat terakhir, semua yang tersisa dijadikan satu. Masih ada waktu untuk latihan sebelum pukul 00.00. */
const NIGHT = "20.30";
/** Semua jam yang dibutuhkan, untuk dicocokkan dengan vercel.json. */
export const REMINDER_TIMES = [...new Set([...DAYTIME, NIGHT, ...mealTimes(false), ...mealTimes(true)])].sort();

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
  const wants = (kind: ReminderKind) => kinds.includes(kind);
  const names = (items: ItemId[]) => items.map((item) => t(ITEM_LABEL[item]).toLowerCase()).join(", ");
  const found: Reminder[] = [];

  const training = wants("latihan") ? plan.items.filter((item) => item !== "intake" && !checked.includes(item)) : [];
  const needsWeight = wants("badan") && isWeighDay(date) && !weighed;
  const cycle = wants("badan") && !tested ? openTest(date) : null;
  const times = mealTimes(fasting);
  const slots = slotsAt(diet, date).toSorted((a, b) => times[a].localeCompare(times[b]));
  // Kalau semua makannya sudah dicatat tapi targetnya kurang, tidak perlu diingatkan.
  const unrecorded = wants("makan") && !checked.includes("intake") ? slots.filter((slot) => !meals[date]?.includes(slot)) : [];

  // Saat puasa, timbang pertama kali diingatkan sebelum sahur.
  const weighTimes = fasting ? [times[0], ...DAYTIME.slice(1)] : DAYTIME;
  if (needsWeight && weighTimes.includes(time)) {
    found.push({
      title: t("Timbang badan dulu"),
      body: t(time !== weighTimes[0]
        ? "Belum diisi. Hanya bisa diisi hari ini, sampai pukul 00.00."
        : fasting ? "Sesudah bangun dan buang air, sebelum sahur." : "Sesudah bangun dan buang air, sebelum makan atau minum."),
      url: "/", tag: "timbang",
    });
  }

  if (DAYTIME.includes(time)) {
    if (training.length > 0) {
      found.push({
        title: t(time === MORNING ? "Hari ini latihan {names}" : "Belum latihan {names}", { names: names(training) }),
        body: t("Kerjakan kapan saja sebelum pukul 00.00."),
        url: "/?tab=latihan", tag: "latihan",
      });
    }
    if (cycle !== null) {
      found.push({
        title: t(isTestDeadline(date) ? "Hari terakhir tes awal siklus {cycle}" : "Tes awal siklus {cycle} belum diisi", { cycle }),
        body: t("Butuh sekitar 15 menit, sebelum latihan."),
        url: "/tes", tag: "tes",
      });
    }
  }

  const slot = unrecorded.find((id) => times[id] === time);
  if (slot !== undefined) {
    const i = slots.indexOf(slot) + 1;
    found.push({
      title: t("Makan {i}: {name}", { i, name: t(mealNames(fasting)[slot]).toLowerCase() }),
      body: t("Sekitar pukul {time}, makan {i} dari {total}. Ketuk untuk melihat menunya.", { time, i, total: slots.length }),
      url: "/?tab=makan", tag: "makan",
    });
  }

  if (time === NIGHT) {
    const left = [
      ...(training.length > 0 ? [names(training)] : []),
      ...(needsWeight ? [t("timbang badan")] : []),
      ...(cycle !== null ? [t("tes awal siklus")] : []),
      ...unrecorded.filter((id) => times[id] < time).map((id) => t(mealNames(fasting)[id]).toLowerCase()),
    ];
    if (left.length > 0) {
      found.push({
        title: t("Hari ini belum lengkap"),
        body: t("Belum: {names}. Terkunci pukul 00.00 WIB.", { names: left.join(", ") }),
        url: "/", tag: "malam",
      });
    }
  }
  return found;
}
