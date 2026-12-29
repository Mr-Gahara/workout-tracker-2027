"use client";

import { useTransition } from "react";
import { saveLang, saveTheme } from "@/app/preferences";
import { useT } from "@/components/lang";

/** Tombol tema dan bahasa. */
export function Settings() {
  const t = useT();
  const [pending, startTransition] = useTransition();

  /** Halaman ikut diperbarui begitu cookie tersimpan. Kalau internet putus, pilihannya tidak tersimpan. */
  const save = (action: () => Promise<void>) => startTransition(() => action().catch(() => {}));

  function switchTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = dark ? "light" : "dark";
    root.dataset.theme = theme;
    save(() => saveTheme(theme));
  }

  return (
    <div className="settings">
      <div className="langs" role="group" aria-label={t("Bahasa")} aria-busy={pending}>
        {(["id", "en"] as const).map((lang) => (
          <button key={lang} type="button" lang={lang} aria-pressed={t.lang === lang} aria-label={lang === "id" ? "Bahasa Indonesia" : "English"} onClick={() => save(() => saveLang(lang))}>
            {lang.toUpperCase()}
          </button>
        ))}
      </div>
      <button type="button" className="icon-button" aria-label={t("Ganti mode terang atau gelap")} onClick={switchTheme}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <g className="sun"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g>
          <path className="moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
        </svg>
      </button>
    </div>
  );
}
