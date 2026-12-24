"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useT } from "@/lib/lang";
import { ERROR_WORDS } from "@/lib/words";

export function TryAgain() {
  const t = useT();
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <div className="error" role="alert">
      <p>{t(...ERROR_WORDS.busy)}</p>
      <button
        type="button"
        className="button button-quiet"
        disabled={busy}
        onClick={() => start(() => router.refresh())}
      >
        {busy ? t("Thora intezar karein", "Please wait") : t("Dobara dekhein", "Try again")}
      </button>
    </div>
  );
}
