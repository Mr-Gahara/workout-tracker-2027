"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useT } from "@/components/lang";

const PAGES = [
  { href: "/", label: "Hari ini" },
  { href: "/rencana", label: "Rencana" },
  { href: "/progres", label: "Progres" },
  { href: "/badan", label: "Badan" },
  { href: "/panduan", label: "Panduan" },
  { href: "/notifikasi", label: "Notifikasi" },
];

function Links({ onPick }: { onPick?: () => void }) {
  const path = usePathname();
  const t = useT();
  return PAGES.map(({ href, label }) => {
    const active = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={onPick}>
        {t(label)}
      </Link>
    );
  });
}

/** Sidebar yang selalu terlihat di desktop. */
export function Sidebar() {
  const t = useT();
  return (
    <nav className="side" aria-label={t("Halaman")}>
      <strong className="side-title">Workout 2027</strong>
      <Links />
    </nav>
  );
}

/** Di HP, sidebar yang sama dibuka lewat tombol Menu. */
export function MenuButton() {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        Menu
      </button>
      <dialog
        ref={ref}
        className="drawer"
        aria-label={t("Halaman")}
        // Ketukan di luar isi sidebar mengenai dialognya sendiri.
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <nav className="side" aria-label={t("Halaman")}>
          <strong className="side-title">Workout 2027</strong>
          <Links onPick={close} />
          <button type="button" className="button plain" onClick={close}>{t("Tutup")}</button>
        </nav>
      </dialog>
    </>
  );
}
