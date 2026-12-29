"use client";

import { startTransition, useActionState } from "react";
import type { Result } from "@/app/actions";

type Props = {
  action: (previous: Result | null, form: FormData) => Promise<Result>;
  button: string;
  children: React.ReactNode;
};

export function SaveForm({ action, button, children }: Props) {
  const [result, submit, pending] = useActionState(action, null);
  return (
    <form
      className="form"
      // Lewat onSubmit supaya isian tidak dikosongkan kalau gagal tersimpan.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => submit(form));
      }}
    >
      {children}
      <div className="actions">
        <button className="button" disabled={pending}>{pending ? "Menyimpan…" : button}</button>
        <span role="status" className={result && !result.ok ? "error" : "muted"}>
          {pending ? "" : result?.message}
        </span>
      </div>
    </form>
  );
}
