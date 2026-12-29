import "server-only";
import { cookies } from "next/headers";
import { translator, type Lang } from "./i18n.ts";

/** Pilihan bahasa dan tema disimpan di cookie supaya halaman langsung tampil benar. */
export async function getPreferences() {
  const jar = await cookies();
  const lang: Lang = jar.get("bahasa")?.value === "en" ? "en" : "id";
  const saved = jar.get("tema")?.value;
  return { lang, theme: saved === "light" || saved === "dark" ? saved : undefined };
}

export const getT = async () => translator((await getPreferences()).lang);
