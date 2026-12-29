import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "sesi";
const MAX_AGE = 400 * 24 * 60 * 60; // batas terlama yang diizinkan browser
const MIN_LENGTH = 12;

/** Password dari environment, atau null kalau belum diatur dengan benar. */
export function appPassword(): string | null {
  const password = process.env.APP_PASSWORD ?? "";
  return password.length >= MIN_LENGTH ? password : null;
}

function same(a: string, b: string) {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}

const sign = (expires: string, password: string) =>
  createHmac("sha256", password).update(`sesi:${expires}`).digest("hex");

export function passwordMatches(input: string) {
  const password = appPassword();
  return password !== null && same(input, password);
}

export async function isLoggedIn(): Promise<boolean> {
  const password = appPassword();
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!password || !expires || !signature) return false;
  return same(signature, sign(expires, password)) && Number(expires) > Date.now();
}

/** Wajib dipanggil di setiap halaman dan server action. */
export async function requireLogin() {
  if (!(await isLoggedIn())) redirect("/login");
}

export async function startSession() {
  const password = appPassword();
  if (!password) throw new Error("APP_PASSWORD belum diatur");
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, password)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
