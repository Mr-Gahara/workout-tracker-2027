"use client";

import { useT } from "@/components/lang";
import { decimal } from "@/lib/i18n";

type Props = { name: string; value?: number; placeholder?: string; required?: boolean };

/** Kolom angka desimal. Koma dan titik sama-sama diterima, lihat cleanNumber di lib/input.ts. */
export function DecimalInput({ name, value, placeholder, required }: Props) {
  const t = useT();
  return (
    <input
      name={name}
      // Jangan diganti type="number": di sebagian HP komanya ditolak dan isinya jadi kosong.
      inputMode="decimal"
      autoComplete="off"
      placeholder={placeholder}
      required={required}
      defaultValue={value === undefined ? "" : decimal(value, t)}
    />
  );
}
