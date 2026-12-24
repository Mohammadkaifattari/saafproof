"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type SubmitEvent } from "react";
import {
  joinVoices,
  remainingIds,
  resultOf,
  type AiView,
  type ItemId,
  type MarkedItem,
} from "@/lib/marks";
import { ERROR_WORDS, errorWords, type ErrorCode } from "@/lib/words";
import { ErrorNote, type FormError } from "./ErrorNote";
import { Looking } from "./Looking";
import { Mark } from "./Mark";
import { PhotoPicker, usePhoto } from "./PhotoPicker";
import { Slip } from "./Slip";

const EXTRAS: { id: ItemId; words: string }[] = [
  { id: "raakh", words: "Raakh ya jalne ke nishan" },
  { id: "pani", words: "Ganda pani" },
  { id: "gaad", words: "Gaad ya keechar" },
  { id: "janwar", words: "Mara hua janwar" },
  { id: "dhakkan", words: "Neeche se khula gutter nikla" },
];

type CompareReply = { view?: AiView; saved?: boolean; error?: string };

/**
 * On a weak connection Gemini's answer can be lost on the way back. The server keeps every
 * answer, so asking a second time brings it at once.
 */
async function askToCompare(id: string, photo: Blob): Promise<CompareReply> {
  const ask = async (ms: number): Promise<CompareReply> => {
    const body = new FormData();
    body.set("photo", photo, "baad.jpg");
    const response = await fetch(`/api/piles/${id}/compare`, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(ms),
    });
    return response.json();
  };
  try {
    return await ask(35_000);
  } catch {
    await new Promise((done) => setTimeout(done, 1_500));
    return ask(50_000);
  }
}

/** From the new photo, to Gemini comparing it, to its slip. Marked by hand when Gemini is away. */
type Stage =
  | { name: "photo" | "looking" | "manual" }
  | { name: "slip"; view: AiView; saved: boolean };

export function DoneForm({ id }: { id: string }) {
  const router = useRouter();
  const [photo, setPhoto] = usePhoto();
  const [stage, setStage] = useState<Stage>({ name: "photo" });
  const [clean, setClean] = useState<boolean | null>(null);
  const [extras, setExtras] = useState<ItemId[]>([]);
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<FormError | null>(null);
  const answer = useRef<HTMLHeadingElement>(null);

  const looking = stage.name === "looking";
  const busy = looking || sending || refreshing;
  const marks: MarkedItem[] = [
    { id: "kachra", haal: clean === false ? "remaining" : "resolved" },
    ...extras.map((extra) => ({ id: extra, haal: "remaining" as const })),
  ];
  const seen = stage.name === "slip" ? stage.view.items : [];
  const result = resultOf(joinVoices(marks, seen));

  const showError = (code: ErrorCode) => setError({ text: ERROR_WORDS[code] });

  // The answer arrives below the photo, so take the reader to it.
  useEffect(() => {
    if (stage.name === "slip" || stage.name === "manual") answer.current?.focus();
  }, [stage.name]);

  function startOver() {
    setStage({ name: "photo" });
    setClean(null);
    setExtras([]);
    setError(null);
  }

  async function compare() {
    if (!photo) return showError("photo_missing");
    setStage({ name: "looking" });
    setError(null);
    try {
      const { view, saved = false, error: code } = await askToCompare(id, photo.blob);
      if (view && view.sameSpot !== "no") {
        // Pressing "Safai ho gayi" was the volunteer's own word.
        setClean(true);
        return setStage({ name: "slip", view, saved });
      }
      if (code === "ai_busy") return setStage({ name: "manual" });
      setStage({ name: "photo" });
      if (view) return showError("other_place");
      setError({ text: errorWords(code) });
      if (code === "claim_lost") startRefresh(() => router.refresh());
    } catch {
      setStage({ name: "photo" });
      showError("busy");
    }
  }

  async function send() {
    if (!photo) return showError("photo_missing");
    if (clean === null) return showError("marks_missing");
    const body = new FormData();
    body.set("photo", photo.blob, "baad.jpg");
    body.set("items", JSON.stringify(marks));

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

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    void (stage.name === "photo" ? compare() : send());
  }

  const tick = (item: ItemId, on: boolean) =>
    setExtras(on ? [...extras, item] : extras.filter((other) => other !== item));
  const already = remainingIds(seen);

  return (
    <form className="done-form" onSubmit={submit} noValidate>
      <section aria-labelledby="after-title">
        <h2 id="after-title">Safai ke baad ki tasveer</h2>
        <p>Usi jagah khare ho kar lein jahan se pehli tasveer li gayi thi.</p>
        <PhotoPicker
          photo={photo}
          disabled={busy}
          scanning={looking}
          onPhoto={(next) => {
            setPhoto(next);
            startOver();
          }}
          onBad={() => showError("photo_bad")}
        />
      </section>

      {looking && <Looking />}

      {stage.name === "slip" && (
        <>
          <section aria-labelledby="slip-title">
            <h2 id="slip-title" ref={answer} tabIndex={-1}>
              Tasveeron ka jawab
            </h2>
            <Slip saidLeft={remainingIds(marks)} ai={stage.view} saved={stage.saved} />
          </section>
          <fieldset disabled={busy}>
            <legend>Kuch aur bhi baqi hai?</legend>
            <div className="choices">
              {!already.includes("kachra") && (
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={clean === false}
                    onChange={(event) => setClean(!event.target.checked)}
                  />
                  Kachra
                </label>
              )}
              {EXTRAS.filter((extra) => !already.includes(extra.id)).map((extra) => (
                <label key={extra.id} className="choice">
                  <input
                    type="checkbox"
                    checked={extras.includes(extra.id)}
                    onChange={(event) => tick(extra.id, event.target.checked)}
                  />
                  {extra.words}
                </label>
              ))}
            </div>
            <p className="hint">Kuch na ho to khali chhor dein.</p>
          </fieldset>
          <div className="note" role="status">
            <p>
              Bhejne par likha jayega: <Mark status={result} />
            </p>
            {result === "adhoora" && (
              <p>Pehle baqi kaam kar ke nayi tasveer le lein, ya aise hi bhej dein.</p>
            )}
            {result === "idara" && <p>Isay khud saaf na karein.</p>}
          </div>
        </>
      )}

      {stage.name === "manual" && (
        <>
          <section aria-labelledby="manual-title">
            <h2 id="manual-title" ref={answer} tabIndex={-1}>
              {ERROR_WORDS.ai_busy}
            </h2>
            <p className="hint">Sab ko likha nazar aayega: AI jaanch nahi hui.</p>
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
                    onChange={(event) => tick(extra.id, event.target.checked)}
                  />
                  {extra.words}
                </label>
              ))}
            </div>
            <p className="hint">Kuch na ho to khali chhor dein.</p>
          </fieldset>
        </>
      )}

      <ErrorNote error={error} />
      <button className="button" type="submit" disabled={busy}>
        {busy ? "Thora intezar karein" : stage.name === "photo" ? "Safai ho gayi" : "Bhejein"}
      </button>
    </form>
  );
}
