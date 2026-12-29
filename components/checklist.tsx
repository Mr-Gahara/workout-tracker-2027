"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toggleItem } from "@/app/actions";
import { useT } from "@/components/lang";
import { ITEM_LABEL, type ItemId } from "@/lib/plan";

const HINT: Partial<Record<ItemId, string>> = {
  kardio: "Sesudah latihan otot",
  intake: "Target makan hari ini tercapai",
};

type Props = { date: string; items: ItemId[]; checked: ItemId[] };

export function Checklist({ date, items, checked }: Props) {
  const router = useRouter();
  const t = useT();
  const [, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [shown, apply] = useOptimistic(checked, (current, { item, on }: { item: ItemId; on: boolean }) =>
    on ? [...current, item] : current.filter((other) => other !== item),
  );

  function toggle(item: ItemId) {
    const on = !shown.includes(item);
    setError("");
    startTransition(async () => {
      apply({ item, on });
      try {
        const result = await toggleItem(date, item, on);
        if (!result.ok) {
          setError(result.message);
          router.refresh();
        }
      } catch {
        setError(t("Gagal tersimpan. Cek internet, lalu coba lagi."));
      }
    });
  }

  const done = items.filter((item) => shown.includes(item)).length;
  return (
    <>
      <ul className="checks">
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              role="checkbox"
              aria-checked={shown.includes(item)}
              className="check"
              onClick={() => toggle(item)}
            >
              <span className="box" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 10.5l4 4 8-9" />
                </svg>
              </span>
              <span>
                <strong>{t(ITEM_LABEL[item])}</strong>
                <span className="small muted">{t(HINT[item] ?? "Semua gerakan otot ini selesai")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={error ? "error" : undefined}>
        {error || (done === items.length ? t("Hari ini lengkap.") : t("{done} dari {total} selesai", { done, total: items.length }))}
      </p>
    </>
  );
}
