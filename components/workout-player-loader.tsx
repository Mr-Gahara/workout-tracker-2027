"use client";

import dynamic from "next/dynamic";

/** Hanya di browser, karena langsung membaca latihan yang belum selesai dari perangkat ini. */
export const WorkoutPlayer = dynamic(() => import("./workout-player").then((mod) => mod.WorkoutPlayer), {
  ssr: false,
  loading: () => <p className="muted">Menyiapkan latihan…</p>,
});
