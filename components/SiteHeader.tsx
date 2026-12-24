"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/lang";
import type { Words } from "@/lib/words";
import { LangButton } from "./LangButton";
import { Logo } from "./Logo";

const LINKS: { href: string; label: Words; under: string | null }[] = [
  { href: "/piles", label: ["Safai mein madad", "Help clean up"], under: "/pile" },
  { href: "/garmi", label: ["Garmi aur pani", "Heat and water"], under: "/garmi" },
  { href: "/#ye-app-kyun", label: ["Ye app kyun", "Why this app"], under: null },
];

/** On the home page it comes after the story, so that page places it with `inPage`. */
export function SiteHeader({ inPage = false }: { inPage?: boolean }) {
  const t = useT();
  const path = usePathname();
  if ((path === "/") !== inPage) return null;
  return (
    <header className={`site-header ${inPage ? "site-header-home" : ""}`}>
      <Link className="logo" href="/">
        <Logo />
      </Link>
      <nav aria-label={t("Safhe", "Pages")}>
        {LINKS.map(({ href, label, under }) => (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href ? "page" : under && path.startsWith(under) ? "true" : undefined
            }
          >
            {t(...label)}
          </Link>
        ))}
      </nav>
      <Link className="button" href="/report">
        {t("Kachra dikhayein", "Report garbage")}
      </Link>
      <LangButton />
    </header>
  );
}
