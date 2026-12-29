"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toggleItem, type Result } from "@/app/actions";
import { useT } from "@/components/lang";
import { ITEM_LABEL, type ItemId } from "@/lib/plan";

/** Centangan langsung berubah di layar, lalu disimpan. Kalau gagal, kembali seperti semula. */
export function useChecks<T>(checked: T[], save: (item: T, on: boolean) => Promise<Result>) {
  const router = useRouter();
  const t = useT();
  const [, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [shown, apply] = useOptimistic(checked, (current, { item, on }: { item: T; on: boolean }) =>
    on ? [...current, item] : current.filter((other) => other !== item),
  );

  function toggle(item: T) {
    const on = !shown.includes(item);
    setError("");
    startTransition(async () => {
      apply({ item, on });
      try {
        const result = await save(item, on);
        if (!result.ok) {
          setError(result.message);
          router.refresh();
        }
      } catch {
        setError(t("Gagal tersimpan. Cek internet, lalu coba lagi."));
      }
    });
  }

  return { shown, toggle, error };
}

type ButtonProps = { on: boolean; title: string; hint: string; onClick: () => void };

export function CheckButton({ on, title, hint, onClick }: ButtonProps) {
  return (
    <button type="button" role="checkbox" aria-checked={on} className="check" onClick={onClick}>
      <span className="box" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10.5l4 4 8-9" />
        </svg>
      </span>
      <span>
        <strong>{title}</strong>
        <span className="small muted">{hint}</span>
      </span>
    </button>
  );
}

type Props = { date: string; items: ItemId[]; checked: ItemId[]; /** Jumlah makan yang sudah dicentang. */ eaten?: number; /** Jumlah makan di hari itu. */ count?: number };

export function Checklist({ date, items, checked, eaten, count = 0 }: Props) {
  const t = useT();
  const { shown, toggle, error } = useChecks(checked, (item, on) => toggleItem(date, item, on));

  function hint(item: ItemId) {
    if (item === "kardio") return t("Sesudah latihan otot");
    if (item !== "intake") return t("Semua gerakan otot ini selesai");
    if (eaten === undefined || shown.includes(item)) return t("Target makan hari ini tercapai");
    return t("{done} dari {total} makan. Tercentang sendiri kalau targetnya tercapai.", { done: eaten, total: count });
  }

  return (
    <>
      <ul className="checks">
        {items.map((item) => (
          <li key={item}>
            <CheckButton on={shown.includes(item)} title={t(ITEM_LABEL[item])} hint={hint(item)} onClick={() => toggle(item)} />
          </li>
        ))}
      </ul>
      <p role="status" className="error" hidden={!error}>{error}</p>
    </>
  );
}
