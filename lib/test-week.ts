import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { now } from "./clock.ts";
import { hasTest } from "./db.ts";
import { isTestDeadline, openTest, todayWib } from "./plan.ts";

const COOKIE = "lewati-tes";
const HOURS = 3;

/** Tes yang sedang dibuka tapi belum diisi, atau null. */
async function pendingTest() {
  const today = todayWib(now());
  const cycle = openTest(today);
  if (cycle === null || (await hasTest(cycle))) return null;
  return { cycle, mustFill: isTestDeadline(today) };
}

/** Membuka laman tes lebih dulu selama tesnya belum diisi. Di hari Minggu tidak bisa dilewati. */
export async function openTestFirst() {
  const pending = await pendingTest();
  if (!pending) return;
  if (!pending.mustFill && (await cookies()).has(COOKIE)) return;
  redirect("/tes");
}

/** Berlaku beberapa jam, jadi lamannya muncul lagi saat web dibuka di lain waktu. */
export async function rememberSkip() {
  (await cookies()).set(COOKIE, "1", { maxAge: HOURS * 60 * 60, sameSite: "lax", httpOnly: true });
}
