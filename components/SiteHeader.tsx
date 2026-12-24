"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/piles", label: "Safai mein madad", under: "/pile" },
  { href: "/garmi", label: "Garmi aur pani", under: "/garmi" },
  { href: "/#ye-app-kyun", label: "Ye app kyun", under: null },
];

/** On the home page it comes after the story, so that page places it with `inPage`. */
export function SiteHeader({ inPage = false }: { inPage?: boolean }) {
  const path = usePathname();
  if ((path === "/") !== inPage) return null;
  return (
    <header className={`site-header dark ${inPage ? "site-header-home" : ""}`}>
      <Link className="logo" href="/">
        <Logo />
      </Link>
      <nav aria-label="Safhe">
        {LINKS.map(({ href, label, under }) => (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href ? "page" : under && path.startsWith(under) ? "true" : undefined
            }
          >
            {label}
          </Link>
        ))}
      </nav>
      <Link className="button" href="/report">
        Kachra dikhayein
      </Link>
    </header>
  );
}
