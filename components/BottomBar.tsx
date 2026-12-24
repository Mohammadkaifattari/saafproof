"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/report", label: "Kachra" },
  { href: "/piles", label: "Safai" },
];

export function BottomBar() {
  const path = usePathname();
  return (
    <nav className="bottom-bar" aria-label="Safhe">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={path === tab.href ? "page" : undefined}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
