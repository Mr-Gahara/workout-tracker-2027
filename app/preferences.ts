"use server";

import { cookies } from "next/headers";
import type { Lang } from "@/lib/i18n";

// Cookie dari server bertahan setahun. Yang dibuat JavaScript dihapus iPhone setelah seminggu.
const remember = async (name: string, value: string) =>
  (await cookies()).set(name, value, { maxAge: 365 * 24 * 60 * 60, sameSite: "lax", httpOnly: true });

export async function saveTheme(theme: "light" | "dark") {
  await remember("tema", theme === "dark" ? "dark" : "light");
}

export async function saveLang(lang: Lang) {
  await remember("bahasa", lang === "en" ? "en" : "id");
}
