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

test("latihan diingatkan pagi, siang, sore, dan malam sampai selesai", () => {
  // Selasa: hari latihan dada, tiga kali makan.
  const day = state("2027-01-05", { tested: true });
  const night = (more: ReminderState) => remindersAt("20.30", more, ID).map(({ body }) => body);
  assert.deepEqual(allDay(day), [
    "06.30 Hari ini latihan dada", "07.00 Makan 1: sarapan", "12.00 Makan 2: makan siang", "12.30 Belum latihan dada",
    "16.30 Belum latihan dada", "19.00 Makan 3: makan malam", "20.30 Hari ini belum lengkap",
  ]);
  assert.deepEqual(night(day), ["Belum: dada, sarapan, makan siang, makan malam. Terkunci pukul 00.00 WIB."]);
  assert.deepEqual(allDay({ ...day, checked: ["dada", "intake"] }), []);
  assert.deepEqual(titles("12.30", { ...day, checked: ["dada"] }), []);
  assert.deepEqual(allDay({ ...day, kinds: ["latihan"] }).length, 4);
  assert.deepEqual(allDay({ ...day, kinds: [] }), []);
  // Senin dengan kardio: yang disebut hanya yang tersisa.
  assert.deepEqual(titles("16.30", state("2027-01-04", { tested: true, checked: ["lengan"] })), ["Belum latihan kardio"]);
  // Rest day tidak menyebut latihan, dan di luar 2027 tidak ada pengingat.
  assert.deepEqual(titles("06.30", state("2027-01-07", { tested: true })), []);
  assert.deepEqual(allDay(state("2026-12-31")), []);
  assert.deepEqual(allDay(state("2028-01-03")), []);
});

test("makan mengikuti jadwal pilihan, dan intake yang kurang cukup dicatat", () => {
  const rest = state("2027-01-07", { tested: true });
  assert.deepEqual(titles("12.00", { ...rest, meals: { "2027-01-07": [1] } }), []);
  assert.deepEqual(remindersAt("20.30", { ...rest, meals: { "2027-01-07": [0, 3] } }, ID)[0].body, "Belum: makan siang. Terkunci pukul 00.00 WIB.");
  // Semua makan tercatat tapi targetnya belum tercapai.
  assert.deepEqual(titles("20.30", { ...rest, meals: { "2027-01-07": [0, 1, 3] } }), []);
  const five = { ...rest, diet: setMealCount(NO_DIET, "2027-01-07", 5) };
  assert.equal(allDay(five).filter((text) => text.includes("Makan")).length, 5);
  // Makan yang jamnya belum tiba tidak disebut di pengingat malam.
  assert.ok(!remindersAt("20.30", five, ID)[0].body.includes("sebelum tidur"));
});

test("timbang dan tes diulang seperti latihan", () => {
  const only = { kinds: ["badan"] as const };
  assert.deepEqual(allDay(state("2027-01-03", only)), [
    "06.30 Timbang badan dulu", "12.30 Timbang badan dulu", "16.30 Timbang badan dulu", "20.30 Hari ini belum lengkap",
  ]);
  assert.deepEqual(allDay(state("2027-01-03", { ...only, weighed: true })), []);
  assert.deepEqual(allDay(state("2027-01-06", only)), [
    "06.30 Tes awal siklus 1 belum diisi", "12.30 Tes awal siklus 1 belum diisi", "16.30 Tes awal siklus 1 belum diisi", "20.30 Hari ini belum lengkap",
  ]);
  assert.deepEqual(allDay(state("2027-01-11", only)), []);
  assert.deepEqual(titles("06.30", state("2027-01-10")), ["Timbang badan dulu", "Hari terakhir tes awal siklus 1"]);
  assert.equal(remindersAt("20.30", state("2027-01-10", only), ID)[0].body, "Belum: timbang badan, tes awal siklus. Terkunci pukul 00.00 WIB.");
  assert.equal(remindersAt("06.30", state("2027-01-04"), translator("en"))[0].title, "Today's workout: arms, cardio");
});

test("saat puasa, timbang diingatkan sebelum sahur", () => {
  const fasting = state("2027-02-14", { diet: setFasting(NO_DIET, "2027-02-08", true) });
  assert.deepEqual(allDay(fasting), [
    "04.00 Timbang badan dulu", "04.00 Makan 1: sahur", "12.30 Timbang badan dulu", "16.30 Timbang badan dulu",
    "18.30 Makan 2: makan berbuka", "20.30 Makan 3: sesudah tarawih", "20.30 Hari ini belum lengkap",
  ]);
});
