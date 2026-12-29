"use client";

import { useState, useTransition } from "react";
import { changeDiet, type DietChange } from "@/app/actions";
import { useT } from "@/components/lang";

/** Tombol untuk mengubah target atau mode makan. */
export function DietButton({ change, plain, children }: { change: DietChange; plain?: boolean; children: React.ReactNode }) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        className={plain ? "button plain" : "button"}
        disabled={pending}
        onClick={() => startTransition(async () => {
          try {
            const result = await changeDiet(change);
            setError(result.ok ? "" : result.message);
          } catch {
            setError(t("Gagal tersimpan. Cek internet, lalu coba lagi."));
          }
        })}
      >
        {children}
      </button>
      {error && <p role="status" className="error">{error}</p>}
    </>
  );
}
