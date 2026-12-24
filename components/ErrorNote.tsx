"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/lib/lang";
import type { Words } from "@/lib/words";

export type FormError = { words: Words };

/** Moves focus to the message, so it is seen and read out even on a long form. */
export function ErrorNote({ error }: { error: FormError | null }) {
  const t = useT();
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) box.current?.focus();
  }, [error]);
  if (!error) return null;
  return (
    <p className="error" role="alert" tabIndex={-1} ref={box}>
      {t(...error.words)}
    </p>
  );
}
