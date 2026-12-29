"use client";

import { useEffect, useRef } from "react";
import { Settings } from "@/components/settings";

type Props = { title: string; onClose?: () => void; children: React.ReactNode };

/** Tanpa onClose, popup sengaja tidak bisa ditutup dan hilang sendiri setelah isinya tersimpan. */
export function Dialog({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    const cancel = (event: Event) => {
      event.preventDefault();
      close.current?.();
    };
    // Beberapa browser tetap menutup dialog kalau Esc atau tombol kembali ditekan dua kali.
    const reopen = () => {
      if (!dialog.isConnected || dialog.open) return;
      if (close.current) close.current();
      else dialog.showModal();
    };
    dialog.addEventListener("cancel", cancel);
    dialog.addEventListener("close", reopen);
    return () => {
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("close", reopen);
      dialog.close();
    };
  }, []);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="judul-popup">
      <div className="section">
        <Settings />
        <h2 id="judul-popup">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
