"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ERROR_WORDS } from "@/lib/words";

export function TryAgain() {
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <div className="error" role="alert">
      <p>{ERROR_WORDS.busy}</p>
      <button
        type="button"
        className="button button-quiet"
        disabled={busy}
        onClick={() => start(() => router.refresh())}
      >
        {busy ? "Thora intezar karein" : "Dobara dekhein"}
      </button>
    </div>
  );
}
