import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { NO_DIET, setFasting, setMealCount } from "../lib/diet.ts";
import { ID, translator } from "../lib/i18n.ts";
import { LEAD_MINUTES, REMINDER_KINDS, REMINDER_TIMES, reminderSlot, remindersAt, type ReminderState } from "../lib/reminders.ts";

const state = (date: string, more: Partial<ReminderState> = {}): ReminderState => ({
  date, diet: NO_DIET, meals: {}, checked: [], weighed: false, tested: false, kinds: REMINDER_KINDS, ...more,
});
const titles = (time: string, more: ReminderState) => remindersAt(time, more, ID).map(({ title }) => title);
/** Semua pengingat sehari, berurutan. */
const allDay = (more: ReminderState) => REMINDER_TIMES.flatMap((time) => titles(time, more).map((title) => `${time} ${title}`));

test("jadwal di vercel.json menutup semua jam pengingat, 15 menit lebih awal", () => {
  const { schedules } = JSON.parse(readFileSync("vercel.json", "utf8")) as { schedules: Record<string, { schedule: string; timezone: string }> };
  const times = Object.values(schedules).flatMap(({ schedule, timezone }) => {
    assert.equal(timezone, "Asia/Jakarta");
    const [minute, hours] = schedule.split(" ");
    return hours.split(",").map((hour) => {
      const at = Number(hour) * 60 + Number(minute) + LEAD_MINUTES;
      return `${String(Math.floor(at / 60)).padStart(2, "0")}.${String(at % 60).padStart(2, "0")}`;
    });
  });
  assert.deepEqual(times.sort(), REMINDER_TIMES);
});

test("jam pengingat dihitung dari jadwal, bukan dari waktu sampainya", () => {
  const at = (scheduled: string, now: string) => reminderSlot(new Date(scheduled), new Date(now));
  assert.deepEqual(at("2027-01-05T11:45:00+07:00", "2027-01-05T11:59:00+07:00"), { date: "2027-01-05", time: "12.00" });
  assert.deepEqual(at("2027-01-05T03:45:00+07:00", "2027-01-05T03:46:00+07:00"), { date: "2027-01-05", time: "04.00" });
  assert.equal(at("2027-01-05T11:45:00+07:00", "2027-01-05T13:00:00+07:00"), null);
  assert.equal(at("2027-01-05T23:30:00+07:00", "2027-01-06T00:05:00+07:00"), null);
  assert.equal(at("", "2027-01-05T13:00:00+07:00"), null);
});

test("pengingat sehari mengikuti jadwal dan yang sudah dikerjakan", () => {
  // Selasa: hari latihan dada, tiga kali makan.
  const day = state("2027-01-05", { tested: true });
  assert.deepEqual(allDay(day), [
    "06.30 Hari ini latihan dada", "07.00 Makan 1: sarapan", "12.00 Makan 2: makan siang", "19.00 Makan 3: makan malam", "21.30 Hari ini belum lengkap",
  ]);
  assert.deepEqual(allDay({ ...day, checked: ["dada", "intake"] }), []);
  assert.deepEqual(titles("12.00", { ...day, meals: { "2027-01-05": [1] } }), []);
  assert.deepEqual(allDay({ ...day, kinds: ["latihan"] }), ["06.30 Hari ini latihan dada"]);
  assert.deepEqual(allDay({ ...day, kinds: [] }), []);
  assert.equal(allDay({ ...day, diet: setMealCount(NO_DIET, "2027-01-05", 5) }).filter((text) => text.includes("Makan")).length, 5);
  // Rest day tidak menyebut latihan.
  assert.deepEqual(titles("06.30", state("2027-01-07", { tested: true })), []);
  assert.equal(remindersAt("21.30", state("2027-01-07", { tested: true }), ID)[0].body, "Belum: intake. Terkunci pukul 00.00 WIB.");
  // Di luar 2027 tidak ada pengingat.
  assert.deepEqual(allDay(state("2026-12-31")), []);
  assert.deepEqual(allDay(state("2028-01-03")), []);
});

test("pengingat timbang, tes, dan puasa", () => {
  assert.deepEqual(titles("06.30", state("2027-01-03")), ["Timbang badan dulu"]);
  assert.deepEqual(titles("06.30", state("2027-01-03", { weighed: true })), []);
  assert.deepEqual(titles("06.30", state("2027-01-04")), ["Hari ini latihan lengan", "Tes awal siklus 1 sudah dibuka"]);
  assert.deepEqual(titles("06.30", state("2027-01-05")), ["Hari ini latihan dada"]);
  assert.deepEqual(titles("06.30", state("2027-01-10")), ["Timbang badan dulu", "Hari terakhir tes awal siklus 1"]);
  assert.equal(remindersAt("21.30", state("2027-01-10"), ID)[0].body, "Belum: intake, timbang badan, tes awal siklus. Terkunci pukul 00.00 WIB.");

  const fasting = state("2027-02-14", { diet: setFasting(NO_DIET, "2027-02-08", true) });
  assert.deepEqual(allDay(fasting), [
    "04.00 Timbang badan dulu", "04.00 Makan 1: sahur", "18.30 Makan 2: makan berbuka", "20.30 Makan 3: sesudah tarawih", "21.30 Hari ini belum lengkap",
  ]);
  assert.equal(remindersAt("06.30", state("2027-01-04"), translator("en"))[0].title, "Today's workout: arms");
});
