"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toggleItem } from "@/app/actions";
import { ITEM_LABEL, type ItemId } from "@/lib/plan";

const HINT: Partial<Record<ItemId, string>> = {
  calisthenics: "Latihan hari ini selesai",
  kardio: "Sesudah latihan otot",
  intake: "Target makan dan minum tercapai",
};

type Props = { date: string; items: ItemId[]; checked: ItemId[] };

export function Checklist({ date, items, checked }: Props) {
  const router = useRouter();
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
        setError("Gagal tersimpan. Cek internet, lalu coba lagi.");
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
                <strong>{ITEM_LABEL[item]}</strong>
                <span className="small muted">{HINT[item] ?? "Otot target, sudah kena?"}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={error ? "error" : undefined}>
        {error || (done === items.length ? "Hari ini lengkap." : `${done} dari ${items.length} selesai`)}
      </p>
    </>
  );
}
