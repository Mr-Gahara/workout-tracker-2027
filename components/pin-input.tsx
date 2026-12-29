"use client";

/** Password web ini hanya angka: papan angka di HP, dan karakter lain dibuang saat diketik atau ditempel. */
export function PinInput() {
  return (
    <input
      type="password"
      name="password"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="current-password"
      required
      autoFocus
      onInput={(event) => (event.currentTarget.value = event.currentTarget.value.replace(/\D/g, ""))}
    />
  );
}
