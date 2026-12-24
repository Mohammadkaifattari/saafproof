"use client";

import { useT } from "@/lib/lang";

export default function Loading() {
  const t = useT();
  return (
    <main className="page">
      <p role="status">{t("Thora intezar karein", "Please wait")}</p>
    </main>
  );
}
