"use client";

import { useRef } from "react";
import { useT } from "@/components/lang";
import { decimal } from "@/lib/i18n";

type Props = { name: string; value?: number; placeholder?: string; required?: boolean };

/** Kolom angka desimal. Tombol komanya ada di sini karena papan angka di sebagian HP tidak punya koma atau titik. */
export function DecimalInput({ name, value, placeholder, required }: Props) {
  const t = useT();
  const ref = useRef<HTMLInputElement>(null);
  const mark = decimal(".", t);

  const addMark = () => {
    const input = ref.current!;
    input.focus();
    if (/[.,]/.test(input.value)) return;
    const start = input.selectionStart ?? input.value.length;
    const text = start === 0 ? `0${mark}` : mark;
    input.setRangeText(text, start, input.selectionEnd ?? start, "end");
  };

  return (
    <span className="decimal">
      <input
        ref={ref}
        name={name}
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        required={required}
        defaultValue={value === undefined ? "" : decimal(value, t)}
      />
      {/* Hanya untuk layar sentuh, jadi dilewati tombol Tab dan pembaca layar. Ditahan supaya papan angkanya tidak menutup. */}
      <button type="button" tabIndex={-1} aria-hidden="true" onMouseDown={(event) => event.preventDefault()} onClick={addMark}>
        {mark}
      </button>
    </span>
  );
}
