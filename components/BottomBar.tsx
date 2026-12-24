"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/report", label: "Kachra", under: "/report" },
  { href: "/piles", label: "Safai", under: "/pile" },
  { href: "/garmi", label: "Garmi", under: "/garmi" },
];

export function BottomBar() {
  const path = usePathname();
  return (
    <nav className="bottom-bar" aria-label="Safhe">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={path === tab.href ? "page" : path.startsWith(tab.under) ? "true" : undefined}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
