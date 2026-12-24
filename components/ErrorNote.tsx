"use client";

import { useEffect, useRef } from "react";

export type FormError = { text: string };

/** Moves focus to the message, so it is seen and read out even on a long form. */
export function ErrorNote({ error }: { error: FormError | null }) {
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) box.current?.focus();
  }, [error]);
  if (!error) return null;
  return (
    <p className="error" role="alert" tabIndex={-1} ref={box}>
      {error.text}
    </p>
  );
}
