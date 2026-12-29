import assert from "node:assert/strict";
import test from "node:test";
import { guideFor } from "../lib/guide.ts";
import { estimateAt, parseCount, parseEstimate, parseIntake, parseWeight, targetFor } from "../lib/input.ts";
import { CYCLES, END, PHASES, START, dateRange, dayName, lockTime, mondayOf, planFor, todayWib } from "../lib/plan.ts";
import { dayStatus, itemTallies, percent, streaks, tally, type Checks } from "../lib/stats.ts";

test("hari berganti tepat 00.00 WIB", () => {
  assert.equal(todayWib(new Date("2026-12-31T16:59:59.999Z")), "2026-12-31");
  assert.equal(todayWib(new Date("2026-12-31T17:00:00Z")), "2027-01-01");
  assert.equal(lockTime("2027-01-01"), Date.parse("2027-01-01T17:00:00Z"));
});

test("rentang tracking", () => {
  assert.equal(planFor("2026-12-31"), null);
  assert.equal(planFor("2028-01-03"), null);
  assert.equal(dateRange(START, END).length, 367);
  assert.equal(dayName(START), "Jumat");
  assert.equal(mondayOf("2027-01-10"), "2027-01-04");
  assert.equal(CYCLES[12].end, END);
});

test("1-3 Januari hanya intake", () => {
  for (const date of dateRange("2027-01-01", "2027-01-03")) {
    assert.deepEqual(planFor(date)?.items, ["intake"]);
    assert.equal(planFor(date)?.cycle, null);
  }
});

test("minggu 4 hari dan 5 hari", () => {
  assert.deepEqual(planFor("2027-01-04")?.items, ["lengan", "calisthenics", "kardio", "intake"]);
  assert.deepEqual(planFor("2027-01-05")?.items, ["dada", "calisthenics", "intake"]);
  assert.deepEqual(planFor("2027-01-07")?.items, ["intake"]);
  assert.deepEqual(planFor("2027-01-08")?.items, ["punggung", "bahu", "core", "calisthenics", "kardio", "intake"]);
  assert.deepEqual(planFor("2027-01-09")?.items, ["intake"]);
  assert.deepEqual(planFor("2027-01-15")?.items, ["punggung", "calisthenics", "kardio", "intake"]);
  assert.deepEqual(planFor("2027-01-16")?.items, ["bahu", "core", "calisthenics", "kardio", "intake"]);
});

test("status, streak, dan persentase", () => {
  const checks: Checks = {
    "2027-01-01": ["intake"],
    "2027-01-02": ["intake"],
    "2027-01-04": ["lengan", "intake"],
    "2027-01-05": ["dada", "calisthenics", "intake"],
    "2027-01-06": ["kaki"],
  };
  const today = "2027-01-06";
  assert.equal(dayStatus(checks, "2027-01-02", today), "lengkap");
  assert.equal(dayStatus(checks, "2027-01-03", today), "bolong");
  assert.equal(dayStatus(checks, "2027-01-04", today), "sebagian");
  assert.equal(dayStatus(checks, today, today), "hari-ini");
  assert.equal(dayStatus(checks, "2027-01-07", today), "nanti");
  assert.deepEqual(streaks(checks, today), { current: 1, best: 2 });

  const intake = itemTallies(checks, today).find((row) => row.item === "intake")!;
  assert.deepEqual([intake.done, intake.total], [4, 5]);
  const first = tally(checks, CYCLES[0].start, CYCLES[0].end, today);
  assert.deepEqual([first.done, first.total], [6, 8]);
  assert.equal(percent(tally(checks, CYCLES[1].start, CYCLES[1].end, today)), null);
});

test("streak tetap benar setelah tahun selesai", () => {
  const checks = Object.fromEntries(dateRange(START, END).map((date) => [date, planFor(date)!.items]));
  assert.deepEqual(streaks(checks, "2028-03-01"), { current: 367, best: 367 });
});

test("membaca angka yang diketik", () => {
  assert.equal(parseWeight("60,5"), 60.5);
  assert.equal(parseWeight(" 60.25 "), 60.25);
  for (const bad of ["", "abc", "5", "999", "60,555", "-60"]) assert.equal(parseWeight(bad), null);
  assert.equal(parseCount(""), null);
  assert.equal(parseCount("12"), 12);
  assert.equal(parseCount("1.5"), undefined);
});

test("semua hari latihan punya pemanasan dan pendinginan", () => {
  for (const date of dateRange(START, END)) {
    const plan = planFor(date)!;
    const guide = guideFor(plan);
    if (plan.rest) assert.equal(guide, null);
    else assert.ok(guide && guide.warmup.length >= 5 && guide.cooldown.length >= 3, date);
  }
});

test("empat fase menutup semua siklus", () => {
  assert.deepEqual(PHASES.map(({ name, start, end }) => [name, start, end]), [
    ["Fondasi", "2027-01-04", "2027-03-28"],
    ["Bangun otot", "2027-03-29", "2027-06-20"],
    ["Tambah kuat", "2027-06-21", "2027-09-12"],
    ["Naik level", "2027-09-13", "2028-01-02"],
  ]);
  assert.deepEqual(PHASES.flatMap(({ cycles }) => cycles), CYCLES);
  for (const phase of PHASES) assert.ok(phase.cycles.every((cycle) => cycle.phase === phase.name));
});

test("target intake mengikuti jenis hari", () => {
  const lines = CYCLES.flatMap(({ number: n }) => [
    `Siklus ${n} kardio : ${3000 + n} / 1 / 2 / 3 / 4 / 2,5`,
    `Siklus ${n} latihan : ${2000 + n} / 1 / 2 / 3 / 4 / 2,5`,
    `Siklus ${n} rest : ${1000 + n} / 1 / 2 / 3 / 4 / 2`,
  ]);
  const intake = parseIntake(lines.join("\r\n"))!;
  const kalori = (date: string) => targetFor(intake, planFor(date)!)[0];
  assert.equal(kalori("2027-01-01"), 1001);
  assert.equal(kalori("2027-01-04"), 3001);
  assert.equal(kalori("2027-01-05"), 2001);
  assert.equal(kalori("2027-01-07"), 1001);
  assert.equal(kalori("2028-01-01"), 3013);
  assert.equal(targetFor(intake, planFor("2027-01-04")!)[5], 2.5);
  assert.equal(parseIntake(lines.slice(1).join("\n")), null);
});

test("membaca perkiraan berat yang ditempel", () => {
  const lines = Array.from({ length: 13 }, (_, i) => `Siklus ${String(i + 1).padStart(2)} : ${60 + i}.0 kg`);
  const estimate = parseEstimate([...lines, "Akhir     : 73.0 kg"].join("\n"))!;
  assert.equal(estimate.length, 14);
  assert.equal(estimateAt(estimate, "2027-01-04"), 60);
  assert.equal(estimateAt(estimate, "2027-01-18"), 60.5);
  assert.equal(estimateAt(estimate, END), 73);
  assert.equal(estimateAt(estimate, START), null);
  assert.equal(parseEstimate(lines.join("\n")), null);
});
