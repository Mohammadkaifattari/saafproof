"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/lang";
import type { Words } from "@/lib/words";

const TABS: { href: string; label: Words; under: string }[] = [
  { href: "/report", label: ["Kachra", "Garbage"], under: "/report" },
  { href: "/piles", label: ["Safai", "Cleaning"], under: "/pile" },
  { href: "/garmi", label: ["Garmi", "Heat"], under: "/garmi" },
];

export function BottomBar() {
  const t = useT();
  const path = usePathname();
  return (
    <nav className="bottom-bar" aria-label={t("Safhe", "Pages")}>
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={path === tab.href ? "page" : path.startsWith(tab.under) ? "true" : undefined}>
          {t(...tab.label)}
        </Link>
      ))}
    </nav>
  );
}
