import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { now } from "./clock.ts";
import { hasTest } from "./db.ts";
import { isTestDeadline, openTest, todayWib } from "./plan.ts";

const COOKIE = "lewati-tes";

/** Tes yang sedang dibuka tapi belum diisi, atau null. */
async function pendingTest() {
  const today = todayWib(now());
  const cycle = openTest(today);
  if (cycle === null || (await hasTest(cycle))) return null;
  return { today, mustFill: isTestDeadline(today) };
}

/** Membuka laman tes lebih dulu selama tesnya belum diisi. Di hari Minggu tidak bisa dilewati. */
export async function openTestFirst() {
  const pending = await pendingTest();
  if (!pending) return;
  if (!pending.mustFill && (await cookies()).get(COOKIE)?.value === pending.today) return;
  redirect("/tes");
}

/** Berlaku untuk hari itu saja, jadi lamannya terbuka sendiri sekali sehari. */
export async function rememberSkip() {
  (await cookies()).set(COOKIE, todayWib(now()), { maxAge: 24 * 60 * 60, sameSite: "lax", httpOnly: true });
}
