"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Halaman yang dibuka lagi setelah lama ditinggal harus menampilkan hari yang benar. */
export function RefreshOnReturn() {
  const router = useRouter();
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);
  return null;
}
