"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import type { ItemId, MarkedItem } from "@/lib/marks";
import { ERROR_WORDS, errorWords, type ErrorCode } from "@/lib/words";
import { ErrorNote, type FormError } from "./ErrorNote";
import { Kerb } from "./Kerb";
import { PhotoPicker, usePhoto } from "./PhotoPicker";

const EXTRAS: { id: ItemId; words: string }[] = [
  { id: "raakh", words: "Raakh ya jalne ke nishan" },
  { id: "pani", words: "Ganda pani" },
  { id: "gaad", words: "Gaad ya keechar" },
  { id: "janwar", words: "Mara hua janwar" },
  { id: "dhakkan", words: "Neeche se khula gutter nikla" },
];

export function DoneForm({ id }: { id: string }) {
  const router = useRouter();
  const [photo, setPhoto] = usePhoto();
  const [clean, setClean] = useState<boolean | null>(null);
  const [extras, setExtras] = useState<ItemId[]>([]);
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<FormError | null>(null);
  const busy = sending || refreshing;
  const allClean = clean === true && extras.length === 0;

  const showError = (code: ErrorCode) => setError({ text: ERROR_WORDS[code] });

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!photo) return showError("photo_missing");
    if (clean === null) return showError("marks_missing");

    const items: MarkedItem[] = [
      { id: "kachra", haal: clean ? "resolved" : "remaining" },
      ...extras.map((extra) => ({ id: extra, haal: "remaining" as const })),
    ];
    const body = new FormData();
    body.set("photo", photo.blob, "baad.jpg");
    body.set("items", JSON.stringify(items));

    setSending(true);
    setError(null);
    try {
      const response = await fetch(`/api/piles/${id}/done`, {
        method: "POST",
        body,
        signal: AbortSignal.timeout(60_000),
      });
      if (response.ok) window.scrollTo(0, 0);
      else setError({ text: errorWords((await response.json()).error) });
    } catch {
      showError("busy");
    } finally {
      setSending(false);
      // Also after an error: it may have been saved with only the answer lost on the way.
      startRefresh(() => router.refresh());
    }
  }

  return (
    <form onSubmit={send} noValidate>
      <Kerb
        steps={[
          { name: "Nayi tasveer", done: photo !== null },
          { name: "Kya bacha", done: clean !== null },
        ]}
      />
      <section aria-labelledby="after-title">
        <h2 id="after-title">Safai ke baad ki tasveer</h2>
        <p>Usi jagah khare ho kar lein jahan se pehli tasveer li gayi thi.</p>
        <PhotoPicker
          photo={photo}
          disabled={busy}
          onPhoto={(next) => {
            setPhoto(next);
            setError(null);
          }}
          onBad={() => showError("photo_bad")}
        />
      </section>

      <fieldset disabled={busy}>
        <legend>Kachra poora saaf ho gaya?</legend>
        <div className="choices">
          <label className="choice">
            <input
              type="radio"
              name="clean"
              checked={clean === true}
              onChange={() => setClean(true)}
            />
            Haan, poora saaf ho gaya
          </label>
          <label className="choice">
            <input
              type="radio"
              name="clean"
              checked={clean === false}
              onChange={() => setClean(false)}
            />
            Nahi, thora kaam baqi
          </label>
        </div>
      </fieldset>

      <fieldset disabled={busy}>
        <legend>Kya in mein se kuch wahan hai?</legend>
        <div className="choices">
          {EXTRAS.map((extra) => (
            <label key={extra.id} className="choice">
              <input
                type="checkbox"
                checked={extras.includes(extra.id)}
                onChange={(event) =>
                  setExtras(
                    event.target.checked
                      ? [...extras, extra.id]
                      : extras.filter((other) => other !== extra.id),
                  )
                }
              />
              {extra.words}
            </label>
          ))}
        </div>
        <p className="hint">Kuch na ho to khali chhor dein.</p>
      </fieldset>

      <ErrorNote error={error} />
      <button className="button" type="submit" disabled={busy}>
        {busy
          ? "Bhej rahe hain, thora intezar karein"
          : clean === null || allClean
            ? "Safai ho gayi"
            : "Bhejein"}
      </button>
    </form>
  );
}
