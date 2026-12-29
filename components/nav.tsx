import Link from "next/link";

const TABS = [
  { href: "/", label: "Hari ini" },
  { href: "/rencana", label: "Rencana" },
  { href: "/progres", label: "Progres" },
  { href: "/badan", label: "Badan" },
];

export function Nav({ current }: { current: string }) {
  return (
    <nav className="nav" aria-label="Halaman">
      {TABS.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
