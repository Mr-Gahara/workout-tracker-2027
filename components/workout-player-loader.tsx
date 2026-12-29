"use client";

import dynamic from "next/dynamic";
import { useT } from "@/components/lang";

function Loading() {
  const t = useT();
  return <p className="muted">{t("Menyiapkan latihan…")}</p>;
}

/** Hanya di browser, karena langsung membaca latihan yang belum selesai dari perangkat ini. */
export const WorkoutPlayer = dynamic(() => import("./workout-player").then((mod) => mod.WorkoutPlayer), {
  ssr: false,
  loading: Loading,
});
