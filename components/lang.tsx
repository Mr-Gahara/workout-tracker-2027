"use client";

import { createContext, useContext, useMemo } from "react";
import { ID, translator, type Lang } from "@/lib/i18n";

const Context = createContext(ID);
export const useT = () => useContext(Context);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Context value={useMemo(() => translator(lang), [lang])}>{children}</Context>;
}

/** Menampilkan **teks tebal** di dalam satu kalimat terjemahan. */
export function Rich({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
