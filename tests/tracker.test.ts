import assert from "node:assert/strict";
import test from "node:test";
import { NO_DIET, calorieAdvice, caloriesAt, dietTarget, isFasting, mealCount, mealSlots, mealsEaten, rampEnd, setCalories, setFasting, setMealCount, startRamp, stopRamp, type Diet } from "../lib/diet.ts";
import { EXERCISE_FIGURES } from "../lib/exercise-figures.ts";
import { HOW_TO, SESSIONS } from "../lib/exercises.ts";
import { FIGURES } from "../lib/figures.ts";
import { equivalents } from "../lib/food.ts";
import { guideFor } from "../lib/guide.ts";
import { estimateAt, parseCount, parseEstimate, parseIntake, parseMeal, wrongAmount, parseWeight, targetFor } from "../lib/input.ts";
import { dayDone, dayTotal, mealPlan } from "../lib/meals.ts";
import { CYCLES, END, MUSCLES, PHASES, PLAN_START, START, addDays, dateRange, dayName, isTestDeadline, isWeighDay, lockTime, mondayOf, nextWeighDay, openTest, planFor, testDeadline, todayWib } from "../lib/plan.ts";
import { INITIAL, advance, buildSteps, parseDose, shownSeconds, trainedMuscles, type Player } from "../lib/player.ts";
import { reviewTest } from "../lib/review.ts";
import { clipsFor } from "../lib/second-view.ts";
import { dayStatus, itemTallies, monthlyPeriods, percent, streaks, tally, weeklyPeriods, type Checks } from "../lib/stats.ts";
import { sameShape, timeline } from "../lib/tween.ts";
import { workoutFor } from "../lib/workout.ts";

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
  assert.deepEqual(planFor("2027-01-04")?.items, ["lengan", "kardio", "intake"]);
  assert.deepEqual(planFor("2027-01-05")?.items, ["dada", "intake"]);
  assert.deepEqual(planFor("2027-01-07")?.items, ["intake"]);
  assert.deepEqual(planFor("2027-01-08")?.items, ["punggung", "bahu", "core", "kardio", "intake"]);
  assert.deepEqual(planFor("2027-01-09")?.items, ["intake"]);
  assert.deepEqual(planFor("2027-01-15")?.items, ["punggung", "kardio", "intake"]);
  assert.deepEqual(planFor("2027-01-16")?.items, ["bahu", "core", "kardio", "intake"]);
});

test("status, streak, dan persentase", () => {
  const checks: Checks = {
    "2027-01-01": ["intake"],
    "2027-01-02": ["intake"],
    "2027-01-04": ["lengan", "intake"],
    "2027-01-05": ["dada", "intake"],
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
  assert.deepEqual([first.done, first.total], [5, 6]);
  assert.equal(percent(tally(checks, CYCLES[1].start, CYCLES[1].end, today)), null);
});

test("streak tetap benar setelah tahun selesai", () => {
  const checks = Object.fromEntries(dateRange(START, END).map((date) => [date, planFor(date)!.items]));
  assert.deepEqual(streaks(checks, "2028-03-01"), { current: 367, best: 367 });
});

test("membaca angka yang diketik", () => {
  assert.equal(parseWeight("60,5"), 60.5);
  assert.equal(parseWeight(" 60.25 "), 60.25);
  assert.equal(parseWeight("60,"), 60);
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
    for (const { name } of [...(guide?.warmup ?? []), ...(guide?.cooldown ?? [])]) {
      assert.ok(FIGURES[name]?.length, `belum ada gambar: ${name}`);
    }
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

test("tes awal siklus dibuka seminggu dan dikunci di hari Minggu", () => {
  assert.equal(openTest("2027-01-03"), null);
  assert.equal(openTest("2027-01-04"), 1);
  assert.equal(openTest("2027-01-10"), 1);
  assert.equal(openTest("2027-01-11"), null);
  assert.equal(isTestDeadline("2027-01-09"), false);
  assert.equal(isTestDeadline("2027-01-10"), true);
  assert.equal(isTestDeadline("2027-01-17"), false);
  for (const { number, start } of CYCLES) {
    assert.equal(openTest(start), number);
    assert.equal(openTest(testDeadline(number)), number);
    assert.equal(openTest(addDays(testDeadline(number), 1)), null);
  }
});

test("hasil tes dibandingkan dan sarannya sesuai data", () => {
  const row = (cycle: number, ...n: number[]) => ({ cycle, pushup_knee: n[0], pushup: n[1], squat: n[2], plank: n[3] });
  const checks = (skip: (date: string, item: string) => boolean): Checks =>
    Object.fromEntries(dateRange(PLAN_START, "2027-01-31").map((date) => [date, planFor(date)!.items.filter((item) => !skip(date, item))]));
  const review = (after: number[], skip: (date: string, item: string) => boolean = () => false, kg?: number) =>
    reviewTest(2, {
      tests: [row(1, 10, 2, 20, 30), row(2, ...after)], checks: checks(skip), today: "2027-02-01",
      weights: kg ? [{ date: "2027-01-31", kg }] : [], estimate: Array.from({ length: 14 }, (_, i) => 60 + i),
    })!;
  const says = (result: ReturnType<typeof review>, text: string) => result.tips.some((item) => item.text.includes(text));

  assert.equal(reviewTest(1, { tests: [row(1, 1, 1, 1, 1)], checks: {}, weights: [], estimate: null, today: "2027-01-04" }), null);

  const good = review([12, 3, 25, 40]);
  assert.equal(good.verdict, "naik");
  assert.deepEqual(good.rows.map(({ change }) => change), [2, 1, 5, 10]);
  assert.equal(good.tips.length, 1);
  assert.equal(good.training.done, good.training.total);

  const missedLegs = review([12, 3, 18, 40], (_, item) => item === "kaki");
  assert.equal(missedLegs.verdict, "naik");
  assert.ok(says(missedLegs, "latihan kaki baru selesai"));
  assert.deepEqual(missedLegs.tips[1].values, { done: 0, total: 4 });

  const same = review([10, 2, 20, 30]);
  assert.equal(same.verdict, "sama");
  assert.ok(says(same, "Squat belum naik padahal latihannya rutin"));
  assert.ok(!says(same, "Target makan"));

  const mixed = review([13, 1, 24, 25]);
  assert.equal(mixed.verdict, "campur");
  assert.ok(says(mixed, "Push-up masih kurang"));
  assert.ok(says(mixed, "Plank belum naik"));
  assert.ok(!says(mixed, "Squat"));

  const down = review([8, 1, 18, 25], (_, item) => item === "intake", 58);
  assert.equal(down.verdict, "turun");
  assert.ok(says(down, "Target makan baru tercapai"));
  assert.ok(says(down, "di bawah perkiraan plan"));
  assert.ok(says(down, "Tidur"));
});

test("timbang badan setiap Minggu", () => {
  assert.equal(isWeighDay("2027-01-03"), true);
  assert.equal(isWeighDay("2027-01-04"), false);
  assert.equal(isWeighDay("2026-12-27"), false);
  assert.equal(nextWeighDay("2026-12-29"), "2027-01-03");
  assert.equal(nextWeighDay("2027-01-03"), "2027-01-03");
  assert.equal(nextWeighDay("2027-01-04"), "2027-01-10");
  assert.equal(nextWeighDay("2028-01-03"), null);
});

test("ringkasan mingguan dan bulanan", () => {
  const checks: Checks = { "2027-01-01": ["intake"], "2027-01-04": ["lengan", "kardio", "intake"], "2027-01-05": ["dada"] };
  const weeks = weeklyPeriods(checks, "2027-01-06");
  assert.deepEqual(weeks.map(({ from, to }) => [from, to]), [["2027-01-01", "2027-01-03"], ["2027-01-04", "2027-01-10"]]);
  assert.deepEqual(weeks[0].overall, { done: 1, total: 3 });
  assert.deepEqual(weeks[1].days, { lengkap: 1, sebagian: 1, bolong: 0 });
  assert.deepEqual(weeks[1].parts[0].tally, { done: 2, total: 2 });
  assert.equal(weeklyPeriods(checks, "2030-01-01").length, 53);
  const months = monthlyPeriods(checks, "2030-01-01");
  assert.equal(months.length, 13);
  assert.deepEqual([months[1].from, months[1].to], ["2027-02-01", "2027-02-28"]);
  assert.equal(months[12].to, END);
});

test("setara makanan", () => {
  const [, protein, carbs, , , water] = equivalents([3000, 140, 420, 80, 30, 3]);
  assert.deepEqual(protein.equals, ["20 potong ayam (800 g)", "20 butir telur", "47 potong tempe (1170 g)"]);
  assert.match(carbs.equals[0], /^1050 g nasi/);
  assert.match(water.equals[0], /^12 gelas/);
});

test("menu sehari mendekati target untuk semua variasi", () => {
  for (const target of [[3000, 140, 420, 80, 30, 3], [2000, 80, 270, 60, 25, 2], [1700, 80, 195, 60, 25, 2], [2740, 80, 455, 60, 25, 2]]) {
    for (let seed = 0; seed < 720; seed++) {
      const [fasting, count] = [seed % 180 >= 90, 2 + Math.floor(seed / 180)];
      const plan = mealPlan(target, seed % 90, undefined, fasting, count);
      assert.deepEqual(plan.meals.map(({ slot }) => slot).sort(), mealSlots(fasting, count));
      assert.deepEqual(plan.meals.map(({ time }) => time), plan.meals.map(({ time }) => time).sort());
      const total = plan.meals.reduce((sum, meal) => sum + meal.kcal, 0);
      assert.ok(Math.abs(total - plan.kcal) < 0.01);
      for (const [got, want, slack] of [[plan.kcal, target[0], 100], [plan.protein, target[1], 5], [plan.carbs, target[2], 11], [plan.fat, target[3], 8]]) {
        assert.ok(Math.abs(got - want) <= slack, `menu ${seed}: ${got} jauh dari ${want}`);
      }
    }
  }
});

test("latihan harian sesuai plan", () => {
  // Minggu ringan 2 set, siklus berat 4 set untuk dua gerakan pertama.
  assert.equal(workoutFor(planFor("2027-01-07")!), null);
  assert.deepEqual(workoutFor(planFor("2027-01-15")!)?.exercises[0], { name: "Row Tas Ransel", unit: "kali", sets: 3, reps: 9, rest: 90 });
  assert.deepEqual(workoutFor(planFor("2027-01-15")!)?.cardio, { name: "Kardio di Tempat", minutes: 8 });
  assert.deepEqual(workoutFor(planFor("2027-01-04")!)?.exercises.map(({ sets }) => sets), [2, 2, 2, 2, 2]);
  assert.deepEqual(workoutFor(planFor("2027-03-12")!)?.exercises.map(({ sets }) => sets), [4, 4, 3, 3, 3]);
  for (const date of dateRange(PLAN_START, END)) {
    const plan = planFor(date)!;
    const workout = workoutFor(plan);
    assert.equal(workout === null, plan.rest);
    assert.equal(Boolean(workout?.cardio), plan.items.includes("kardio"));
    for (const { reps } of workout?.exercises ?? []) assert.ok(reps > 0, date);
  }
});

test("setiap gerakan punya cara dan gambar", () => {
  assert.equal(SESSIONS.length, PHASES.length);
  assert.deepEqual(Object.keys(EXERCISE_FIGURES).sort(), Object.keys(HOW_TO).sort());
  for (const { frames, captions } of Object.values(EXERCISE_FIGURES)) assert.equal(frames.length, captions.length);
  for (const session of SESSIONS.flat()) {
    for (const { name } of session.exercises) assert.ok(HOW_TO[name], name);
    if (session.cardio) assert.ok(HOW_TO[session.cardio.name]);
  }
});

test("setiap gerakan bergerak dan terlihat dari dua sudut", () => {
  for (const name of [...Object.keys(EXERCISE_FIGURES), ...Object.keys(FIGURES)]) {
    const [first, second] = clipsFor(name);
    assert.notEqual(first.angle, second.angle, name);
    assert.equal(first.frames.length, second.frames.length, name);
    for (const { frames, loop } of [first, second]) {
      assert.ok(new Set(frames.map((frame) => JSON.stringify(frame))).size > 1, `${name} tidak bergerak`);
      assert.equal(sameShape(frames).length, frames.length, name);
      for (const { near, far = [] } of timeline(frames, loop).frames) {
        for (const [x, y] of [...near, ...far].flat()) assert.ok(Number.isFinite(x) && Number.isFinite(y), name);
      }
    }
  }
});

test("tidak ada gerakan yang butuh meja kokoh atau kembar dalam satu hari", () => {
  for (const { exercises } of SESSIONS.flat()) {
    const names = exercises.map(({ name }) => name);
    assert.equal(new Set(names).size, names.length);
    assert.ok(!names.some((name) => /meja/i.test(name + HOW_TO[name].how) || name === "Pike Push-up di Kursi"));
  }
});

test("takaran waktu", () => {
  assert.deepEqual(parseDose("20–30 detik per sisi"), { seconds: 30, sides: 2 });
  assert.deepEqual(parseDose("1 menit"), { seconds: 60, sides: 1 });
  assert.deepEqual(parseDose("8 kali per sisi"), { seconds: null, sides: 1 });
});

test("mode latihan", () => {
  const plan = planFor("2027-01-15")!;
  const steps = buildSteps(guideFor(plan)!, workoutFor(plan)!);
  const first = steps.findIndex(({ kind }) => kind === "latihan");
  let state: Player = advance(INITIAL, { type: "pindah", step: first, now: 0 }, steps);
  const act = (type: "mulai" | "jeda" | "lanjut" | "selesai-set" | "tik", now: number) => (state = advance(state, { type, now }, steps));

  // Set tidak jalan sebelum tombol mulai ditekan.
  assert.equal(act("tik", 5_000).mode, "siap");
  act("mulai", 10_000);
  assert.equal(shownSeconds(state, 25_000), 15);
  act("jeda", 25_000);
  assert.equal(shownSeconds(state, 99_000), 15);
  act("lanjut", 100_000);
  assert.equal(shownSeconds(state, 105_000), 20);

  // Selesai set memulai istirahat, lalu menunggu tombol mulai lagi.
  act("selesai-set", 110_000);
  assert.deepEqual([state.mode, state.set, shownSeconds(state, 110_000)], ["istirahat", 2, 90]);
  assert.equal(advance(state, { type: "tambah-istirahat" }, steps).length, 105);
  assert.equal(advance(state, { type: "lewati-istirahat" }, steps).mode, "siap");
  assert.equal(act("tik", 199_000).mode, "istirahat");
  act("tik", 200_000);
  assert.deepEqual([state.mode, state.set, state.bells], ["siap", 2, 1]);

  // Sesudah set terakhir pindah ke gerakan berikutnya.
  for (const now of [210_000, 310_000]) {
    act("mulai", now);
    act("selesai-set", now + 1_000);
    act("tik", now + 95_000);
  }
  assert.deepEqual([state.step, state.set, state.mode, state.done], [first + 1, 1, "siap", [first]]);

  // Regangan per sisi: sisi 2 juga menunggu tombol mulai.
  const stretch = steps.findIndex(({ sides }) => sides === 2);
  state = advance(state, { type: "pindah", step: stretch, now: 0 }, steps);
  act("mulai", 0);
  act("tik", 30_000);
  assert.deepEqual([state.step, state.side, state.mode], [stretch, 2, "siap"]);

  // Langkah yang dilewati tidak dihitung selesai.
  state = advance(state, { type: "pindah", step: steps.length, now: 60_000 }, steps);
  assert.equal(state.mode, "selesai");
  assert.deepEqual(state.done, [first]);
});

test("otot baru bisa dicentang kalau semua gerakannya selesai", () => {
  for (const date of dateRange(PLAN_START, END)) {
    const plan = planFor(date)!;
    const guide = guideFor(plan);
    if (!guide) continue;
    const muscles = MUSCLES.filter((muscle) => plan.items.includes(muscle));
    const steps = buildSteps(guide, workoutFor(plan)!);
    const all = steps.map((_, i) => i);
    assert.deepEqual(trainedMuscles(steps, [], muscles), [], date);
    assert.deepEqual(trainedMuscles(steps, all, muscles), muscles, date);
    if (muscles.length === 1) continue;
    for (const muscle of muscles) {
      const own = all.filter((i) => HOW_TO[steps[i].name]?.muscle === muscle);
      assert.ok(own.length > 0, `${date} tidak punya gerakan ${muscle}`);
      assert.deepEqual(trainedMuscles(steps, own, muscles), [muscle], date);
    }
  }
});

test("kalori mengikuti tanggal dan selisihnya dari karbo", () => {
  const target = [3000, 140, 420, 80, 30, 3];
  const intake = CYCLES.map(() => ({ kardio: target, latihan: target, rest: target }));
  const at = (diet: Diet, date: string) => dietTarget(intake, diet, planFor(date)!);
  const more = setCalories(NO_DIET, "2027-02-10", 150);
  assert.deepEqual(at(more, "2027-02-09"), target);
  assert.deepEqual(at(more, "2027-02-10"), [3150, 140, 460, 80, 30, 3]);
  assert.deepEqual(at(setCalories(more, "2027-03-01", 0), "2027-02-20")[0], 3150);

  const ramp = startRamp(more, "2027-03-01");
  assert.deepEqual(["2027-02-28", "2027-03-01", "2027-03-05", "2027-03-09"].map((date) => caloriesAt(ramp, date)), [150, -150, 0, 150]);
  assert.equal(rampEnd(ramp, "2027-03-08"), "2027-03-09");
  assert.equal(rampEnd(ramp, "2027-03-09"), null);
  assert.equal(startRamp(ramp, "2027-03-03"), ramp);
  const stopped = stopRamp(ramp, "2027-03-06");
  assert.deepEqual(["2027-03-05", "2027-03-06", "2027-04-01"].map((date) => caloriesAt(stopped, date)), [0, 150, 150]);

  // Tidak pernah lebih dari 300 kkal di bawah plan.
  assert.deepEqual(startRamp(setCalories(NO_DIET, "2027-03-01", -150), "2027-03-01").calories.map(({ value }) => value), [-300, -300, -150]);

  const fasting = setFasting(setFasting(NO_DIET, "2027-02-08", true), "2027-03-10", false);
  assert.deepEqual(["2027-02-07", "2027-02-08", "2027-03-09", "2027-03-10"].map((date) => isFasting(fasting, date)), [false, true, true, false]);
});

test("saran kalori dari timbangan", () => {
  const sunday = (week: number) => addDays("2027-03-07", week * 7);
  const eaten: Checks = Object.fromEntries(dateRange("2027-03-01", "2027-05-30").map((date) => [date, ["intake"]]));
  const advise = (kg: (number | null)[], extra: Partial<Parameters<typeof calorieAdvice>[0]> = {}) =>
    calorieAdvice({
      diet: NO_DIET, checks: eaten, meals: {}, estimate: null, today: sunday(kg.length - 1),
      weights: kg.flatMap((value, i) => (value === null ? [] : [{ date: sunday(i), kg: value }])), ...extra,
    });
  const kind = (...kg: (number | null)[]) => advise(kg).kind;

  assert.equal(kind(70, 70.2), "belum");
  assert.equal(kind(70, 70.2, 70.4), "pas");
  assert.equal(kind(70, 70, 70), "tambah");
  assert.equal(kind(70, 70.1, 70.1), "tambah");
  // Satu timbangan yang turun sendiri belum mengubah target.
  assert.equal(kind(70, 70.3, 69.9), "lambat");
  assert.equal(kind(70, null, 70), "tambah");
  assert.equal(kind(70, 70.2, null, 70.4), "pas");
  assert.equal(kind(70, 70.6, 71.2), "cepat");
  assert.equal(kind(70, 70.6, 71.2, 71.8), "kurangi");
  assert.equal(kind(70, 70.6, 71.1, 71.7), "cepat");

  // Plan melarang mengurangi kalori selama berat masih di bawah perkiraan.
  assert.equal(advise([70, 70.6, 71.2, 71.8], { estimate: Array(14).fill(80) }).kind, "cepat");
  assert.equal(advise([70, 70.6, 71.2, 71.8], { estimate: Array(14).fill(60) }).kind, "kurangi");

  // Makan yang belum rutin dibenahi dulu, bukan ditambah.
  const days = dateRange(sunday(0), sunday(2));
  const lazy = advise([70, 70, 70], {
    checks: Object.fromEntries(days.slice(0, 5).map((date) => [date, ["intake"]])), meals: Object.fromEntries(days.map((date) => [date, [1, 3]])),
  });
  assert.deepEqual(lazy, { kind: "rutinkan", done: 5, total: 14, meal: 0 });

  // Sesudah target berubah, timbangan lama tidak dipakai lagi.
  const first = setCalories(NO_DIET, sunday(2), 150);
  assert.equal(advise([70, 70, 70], { diet: first }).kind, "belum");
  assert.equal(advise([70, 70, 70, 70], { diet: first }).kind, "belum");
  const again = advise([70, 70, 70, 70, 70], { diet: first });
  assert.ok(again.kind === "tambah" && again.next === 300 && !again.doctor);
  const third = advise([70, 70, 70], { diet: setCalories(NO_DIET, sunday(0), 300) });
  assert.ok(third.kind === "tambah" && third.doctor);
  assert.equal(advise([70, 70, 70], { diet: setCalories(NO_DIET, sunday(0), 450) }).kind, "dokter");
  assert.equal(advise([70, 70, 70], { diet: startRamp(NO_DIET, sunday(2)) }).kind, "bertahap");
  assert.equal(advise([70, 70, 70], { today: sunday(4) }).kind, "belum");
});

test("jumlah makan dan isian manual", () => {
  const diet = setMealCount(setMealCount(NO_DIET, "2027-01-10", 2), "2027-02-01", 5);
  assert.deepEqual(["2027-01-09", "2027-01-10", "2027-02-01"].map((date) => mealCount(diet, date)), [3, 2, 5]);
  assert.deepEqual(mealsEaten(diet, { "2027-01-10": [0, 1, 3] }, "2027-01-10"), [1, 3]);

  assert.deepEqual(parseMeal(["650", "30", "80,5", "", "4", "0,5"]), [650, 30, 80.5, 0, 4, 0.5]);
  assert.deepEqual(parseMeal(["", "30", "80", "20", "", ""]), [620, 30, 80, 20, 0, 0]);
  assert.equal(parseMeal(["", "", "", "", "", ""]), null);
  assert.equal(parseMeal(["banyak", "", "", "", "", ""]), null);
  assert.equal(parseMeal(["650", "", "", "", "", "500"]), null);
  const liters = (text: string) => parseMeal(["", "", "", "", "", text])?.[5];
  assert.deepEqual(["0.5", "0,5", "1.5", "1,25", ",5", ".5", "1,", "0. 5", "0,125", "1,333"].map(liters), [0.5, 0.5, 1.5, 1.25, 0.5, 0.5, 1, 0.5, 0.13, 1.33]);
  for (const bad of ["0,5,5", "0..5", ",", "-1", "10,5"]) assert.equal(liters(bad), undefined, bad);
  assert.equal(wrongAmount(["650", "", "", "0.4", "", ""]), -1);
  assert.equal(wrongAmount(["1.250", "", "", "0.4", "", ""]), 0);
  assert.equal(wrongAmount(["", "", "", "0,4,1", "", ""]), 3);
  // Titik ribuan tidak boleh diam-diam dibaca sebagai desimal.
  assert.equal(parseMeal(["1.250", "", "", "", "", ""]), null);

  const day = { target: [3000, 140, 420, 80, 30, 3], seed: 4, fasting: false, count: 3 };
  assert.equal(dayDone({ ...day, eaten: [0, 1], entries: {} }), false);
  assert.equal(dayDone({ ...day, eaten: [0, 1, 3], entries: {} }), true);
  // Dengan isian manual, yang dinilai totalnya, bukan jumlah centangannya.
  const small = { 0: [300, 10, 40, 5, 2, 0.5], 1: [500, 20, 60, 10, 3, 0.5], 3: [500, 20, 60, 10, 3, 0.25] };
  assert.deepEqual(dayTotal({ ...day, eaten: [0, 1, 3], entries: small }), [1300, 50, 160, 25, 8, 1.25]);
  assert.equal(dayDone({ ...day, eaten: [0, 1, 3], entries: small }), false);
  assert.equal(dayDone({ ...day, eaten: [1, 3], entries: { 1: [1500, 70, 0, 0, 0, 0], 3: [1420, 62, 0, 0, 0, 0] } }), true);
  // Angka kecil tidak boleh hilang dibulatkan, misalnya lemak 0,4 g menjadi 0.
  assert.deepEqual(dayTotal({ ...day, eaten: [0, 1], entries: { 0: [4, 0.1, 1.25, 0.4, 0.3, 0.1], 1: [0.5, 0.2, 0.5, 0.05, 0, 0.2] } }), [4.5, 0.3, 1.75, 0.45, 0.3, 0.3]);
  // Mencatat air saja tidak mengubah kalori dari menu.
  const water = { 0: [0, 0, 0, 0, 3, 0.5] };
  const menu = dayTotal({ ...day, eaten: [0, 1, 3], entries: {} });
  assert.deepEqual(dayTotal({ ...day, eaten: [0, 1, 3], entries: water }), [...menu.slice(0, 4), 3, 0.5]);
  assert.equal(dayDone({ ...day, eaten: [0, 1, 3], entries: water }), true);
  assert.deepEqual(dayTotal({ ...day, eaten: [], entries: water }), [0, 0, 0, 0, 3, 0.5]);
  // Isian di makan yang tidak dicentang tidak dihitung.
  assert.equal(dayTotal({ ...day, eaten: [1], entries: small })[0], 500);
});
