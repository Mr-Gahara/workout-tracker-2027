"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { appPassword, passwordMatches, requireLogin, startSession } from "@/lib/auth";
import { now } from "@/lib/clock";
import * as db from "@/lib/db";
import { SLOTS, calorieAdvice, mealsEaten, rampEnd, setCalories, setFasting, startRamp, stopRamp, type Diet } from "@/lib/diet";
import { NOTE_MAX, parseCount, parseEstimate, parseIntake, parseWeight } from "@/lib/input";
import { inRange, isTestDeadline, isWeighDay, openTest, planFor, todayWib, type ItemId } from "@/lib/plan";
import { getT } from "@/lib/preferences";
import { rememberSkip } from "@/lib/test-week";

export type Result = { ok: boolean; message: string };

const MAX_FAILURES = 10;
const DAY_CLOSED = "Hari sudah berganti, jadi tidak bisa diisi lagi.";

async function fail(text: string, values?: Record<string, number>): Promise<Result> {
  return { ok: false, message: (await getT())(text, values) };
}

async function saved(text = "Tersimpan."): Promise<Result> {
  revalidatePath("/", "layout");
  return { ok: true, message: (await getT())(text) };
}

export async function login(_: Result | null, form: FormData): Promise<Result> {
  if (!appPassword()) return fail("APP_PASSWORD belum diatur, minimal 12 karakter.");
  if ((await db.countLoginFailures()) >= MAX_FAILURES) {
    return fail("Terlalu banyak percobaan. Coba lagi 15 menit lagi.");
  }
  if (!passwordMatches(String(form.get("password") ?? ""))) {
    await db.addLoginFailure();
    return fail("Password salah.");
  }
  await startSession();
  redirect("/");
}

/** Hanya hari ini (WIB) yang bisa diisi. Tanggal dari browser cuma dicocokkan. */
async function whyClosed(date: string, item: ItemId): Promise<Result | null> {
  const today = todayWib(now());
  if (date !== today) return fail(DAY_CLOSED);
  if (!planFor(today)?.items.includes(item)) return fail("Tidak ada di jadwal hari ini.");
  if (isWeighDay(today) && !(await db.hasWeight(today))) return fail("Isi berat badan dulu.");
  if (isTestDeadline(today) && !(await db.hasTest(openTest(today)!))) return fail("Isi tes awal siklus dulu.");
  return null;
}

export async function toggleItem(date: string, item: ItemId, checked: boolean): Promise<Result> {
  await requireLogin();
  const closed = await whyClosed(date, item);
  if (closed) return closed;
  await db.setCheck(date, item, checked === true);
  // Centangan sebagian tetap disimpan, supaya Intake yang tersentuh tidak menghapusnya.
  if (item === "intake" && checked !== true && (await db.getMeals())[date]?.length === SLOTS.length) await db.setMeals(date, []);
  return saved();
}

export async function toggleMeal(date: string, slot: number, checked: boolean): Promise<Result> {
  await requireLogin();
  const closed = await whyClosed(date, "intake");
  if (closed) return closed;
  const eaten = mealsEaten(await db.getChecks(), await db.getMeals(), date);
  await db.setMeals(date, SLOTS.filter((other) => (other === slot ? checked === true : eaten.includes(other))));
  return saved();
}

export type DietChange = "puasa" | "puasa-selesai" | "bertahap" | "bertahap-selesai" | "terapkan" | "biarkan" | "kembali";

/** Sarannya dihitung ulang di server, jadi tombol yang tertekan dua kali tidak menambah dua kali. */
export async function changeDiet(change: DietChange): Promise<Result> {
  await requireLogin();
  const today = todayWib(now());
  if (!inRange(today)) return fail("Baru bisa dipakai mulai 1 Januari 2027.");
  const diet = await db.getDiet();
  const store = async (next: Diet) => {
    await db.setDiet(next);
    return saved();
  };
  if (change === "puasa" || change === "puasa-selesai") return store(setFasting(diet, today, change === "puasa"));
  if (change === "bertahap") return store(startRamp(diet, today));
  if (change === "bertahap-selesai") return store(stopRamp(diet, today));
  if (change === "kembali") return rampEnd(diet, today) ? fail("Hentikan mode naik bertahap dulu.") : store(setCalories(diet, today, 0));

  const [weights, checks, meals, estimate] = await Promise.all([db.getWeights(), db.getChecks(), db.getMeals(), db.getEstimate()]);
  if (change === "biarkan") return store({ ...diet, ignored: weights.at(-1)?.date ?? null });
  const advice = calorieAdvice({ diet, weights, checks, meals, estimate, today });
  if (advice.kind !== "tambah" && advice.kind !== "kurangi") return fail("Sarannya sudah diterapkan atau sudah berubah.");
  return store(setCalories(diet, today, advice.next));
}

export async function saveNote(date: string, _: Result | null, form: FormData): Promise<Result> {
  await requireLogin();
  const today = todayWib(now());
  if (date !== today || !inRange(today)) return fail(DAY_CLOSED);
  const body = String(form.get("note") ?? "").trim();
  if (body.length > NOTE_MAX) return fail("Catatan paling panjang {n} huruf.", { n: NOTE_MAX });
  await db.setNote(today, body);
  return saved("Catatan tersimpan.");
}

export async function saveWeight(date: string, _: Result | null, form: FormData): Promise<Result> {
  await requireLogin();
  const today = todayWib(now());
  if (date !== today || !isWeighDay(today)) return fail("Berat hanya bisa diisi di hari Minggu.");
  const kg = parseWeight(String(form.get("kg") ?? ""));
  if (kg === null) return fail("Isi angka dalam kg, misalnya 60,5.");
  await db.setWeight(today, kg);
  return saved("Berat tersimpan.");
}

export async function saveTest(cycle: number, _: Result | null, form: FormData): Promise<Result> {
  await requireLogin();
  if (openTest(todayWib(now())) !== cycle) return fail("Tes hanya bisa diisi di minggu pertama siklus.");
  const read = (name: string) => parseCount(String(form.get(name) ?? ""));
  const [pushup_knee, pushup, squat, plank] = ["pushup_knee", "pushup", "squat", "plank"].map(read);
  if (pushup_knee === undefined || pushup === undefined || squat === undefined || plank === undefined) {
    return fail("Isi dengan angka bulat.");
  }
  if (pushup_knee === null || pushup === null || squat === null || plank === null) {
    return fail("Isi keempat angkanya. Kalau belum sanggup, isi 0.");
  }
  await db.setTest({ cycle, pushup_knee, pushup, squat, plank });
  revalidatePath("/", "layout");
  redirect("/badan?tab=tes#hasil");
}

/** Melewati laman tes untuk sementara. */
export async function skipTest() {
  await requireLogin();
  await rememberSkip();
  redirect("/");
}

/** Target intake dan perkiraan berat ditempel sekaligus. Salah satu saja juga boleh. */
export async function savePlanData(_: Result | null, form: FormData): Promise<Result> {
  await requireLogin();
  const text = String(form.get("text") ?? "");
  const intake = parseIntake(text);
  const estimate = parseEstimate(text);
  if (!intake && !estimate) return fail("Belum terbaca. Salin seluruh isi data-untuk-web.txt, lalu tempel lagi.");
  if (intake) await db.setIntake(intake);
  if (estimate) await db.setEstimate(estimate);
  if (intake && estimate) return saved("Target intake dan Perkiraan berat tersimpan.");
  return saved(intake ? "Target intake tersimpan." : "Perkiraan berat tersimpan.");
}
