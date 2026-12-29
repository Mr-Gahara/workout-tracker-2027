import "server-only";

/** Waktu server. TRACKER_NOW hanya untuk mencoba tanggal lain saat development. */
export function now(): Date {
  if (process.env.NODE_ENV !== "production" && process.env.TRACKER_NOW) {
    return new Date(process.env.TRACKER_NOW);
  }
  return new Date();
}
