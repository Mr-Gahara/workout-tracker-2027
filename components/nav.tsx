"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/components/lang";

const TABS = [
  { href: "/", label: "Hari ini" },
  { href: "/rencana", label: "Rencana" },
  { href: "/progres", label: "Progres" },
  { href: "/badan", label: "Badan" },
];

export function Nav() {
  const path = usePathname();
  const t = useT();
  return (
    <nav className="nav" aria-label={t("Halaman")}>
      <strong className="nav-title">Workout 2027</strong>
      {TABS.map(({ href, label }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
