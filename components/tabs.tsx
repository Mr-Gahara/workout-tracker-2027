"use client";

import { useSearchParams } from "next/navigation";
import { useT } from "@/components/lang";

type Tab = { id: string; label: string; content: React.ReactNode };

/** Tab di bawah layar. Pilihannya disimpan di alamat, jadi bisa ditautkan dan tetap sama setelah dimuat ulang. */
export function Tabs({ tabs, first = tabs[0].id }: { tabs: Tab[]; first?: string }) {
  const t = useT();
  const wanted = useSearchParams().get("tab");
  const active = tabs.some(({ id }) => id === wanted) ? wanted : first;

  function open(id: string) {
    window.history.replaceState(null, "", `${window.location.pathname}?tab=${id}`);
    window.scrollTo(0, 0);
  }

  return (
    <>
      {tabs.map(({ id, content }) => (
        <div key={id} className="panel" hidden={id !== active}>{content}</div>
      ))}
      <nav className="tabs" aria-label={t("Bagian halaman")}>
        {tabs.map(({ id, label }) => (
          <button key={id} type="button" aria-current={id === active ? "true" : undefined} onClick={() => open(id)}>
            {t(label)}
          </button>
        ))}
      </nav>
    </>
  );
}
