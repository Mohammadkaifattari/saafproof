"use client";

import Link from "next/link";
import { Title, useT } from "@/lib/lang";

export default function NotFound() {
  const t = useT();
  return (
    <main className="page">
      <Title roman="Safai ki jagah" english="Place to clean" />
      <h1>{t("Ye jagah nahi mili", "We could not find this place")}</h1>
      <p>
        {t(
          "Shayad link adhoora hai. Yahan se dobara dekhein.",
          "Maybe the link is not complete. Look again from here.",
        )}
      </p>
      <Link className="button" href="/piles">
        {t("Safai wali jagahein dekhein", "See places to clean")}
      </Link>
    </main>
  );
}
