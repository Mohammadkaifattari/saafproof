"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { NAME_MAX, NAME_MIN } from "@/lib/kinds";
import { ERROR_WORDS, errorWords } from "@/lib/words";
import { ErrorNote, type FormError } from "./ErrorNote";

export function ClaimForm({ id }: { id: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<FormError | null>(null);
  const busy = sending || refreshing;

  async function claim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (name.trim().length < NAME_MIN) return setError({ text: ERROR_WORDS.name_missing });
    setSending(true);
    setError(null);
    try {
      const response = await fetch(`/api/piles/${id}/claim`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) setError({ text: errorWords((await response.json()).error) });
    } catch {
      setError({ text: ERROR_WORDS.busy });
    } finally {
      setSending(false);
      // Also after an error: someone else may have it, or it worked and only the answer was lost.
      startRefresh(() => router.refresh());
    }
  }

  if (!open) {
    return (
      <button className="button" type="button" onClick={() => setOpen(true)}>
        Ye safai main karunga
      </button>
    );
  }
  return (
    <form onSubmit={claim} noValidate>
      <p>Dastane aur joote pehnein. Toota sheesha, sui ya gutter ka pani nazar aaye to ruk jayein.</p>
      <label className="field">
        Aap ka naam
        <input
          type="text"
          value={name}
          maxLength={NAME_MAX}
          autoFocus
          autoComplete="given-name"
          placeholder="Jaise: Ali"
          disabled={busy}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <p className="hint">Sirf pehla naam likhein. Ye sab ko nazar aayega.</p>
      <ErrorNote error={error} />
      <button className="button" type="submit" disabled={busy}>
        {busy ? "Thora intezar karein" : "Haan, main karunga"}
      </button>
    </form>
  );
}
