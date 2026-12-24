"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type SubmitEvent } from "react";
import { findMe, type Point } from "@/lib/browser";
import {
  KINDS,
  NISHANI_MAX,
  NISHANI_MIN,
  type Kind,
  type Look,
  type PublicPile,
} from "@/lib/kinds";
import { ERROR_WORDS, KIND_WORDS, errorWords, type ErrorCode } from "@/lib/words";
import { AuthorityHelp } from "./AuthorityHelp";
import { ErrorNote, type FormError } from "./ErrorNote";
import { LookNote, type LookState } from "./LookNote";
import { Mark } from "./Mark";
import { PhotoPicker, usePhoto, type Photo } from "./PhotoPicker";
import { StreetMap } from "./StreetMap";

type Place = Point & { accuracy: number | null };

/** How long pressing "Bhejein" waits for Gemini to finish looking at the photo. */
const LOOK_WAIT_MS = 15_000;

async function askLook(photo: Photo): Promise<Look | null> {
  const body = new FormData();
  body.set("photo", photo.blob, "kachra.jpg");
  try {
    const response = await fetch("/api/look", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(60_000),
    });
    return response.ok ? (await response.json()).look : null;
  } catch {
    return null;
  }
}

export function ReportForm() {
  const [photo, setPhoto] = usePhoto();
  const [kind, setKind] = useState<Kind | null>(null);
  const [sharp, setSharp] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeNote, setPlaceNote] = useState("");
  const [mapFailed, setMapFailed] = useState(false);
  const [nishani, setNishani] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [sent, setSent] = useState<PublicPile | null>(null);
  const [look, setLook] = useState<LookState>("none");
  const [dropped, setDropped] = useState<string[]>([]);
  const lookRun = useRef<Promise<Look | null>>(Promise.resolve(null));

  const pins = useMemo(
    () => (place ? [{ id: "nishan", lat: place.lat, lng: place.lng, title: "Nishan" }] : []),
    [place],
  );
  const placeDone = place !== null || nishani.trim().length >= NISHANI_MIN;
  const landmarkNeeded = !place && (mapFailed || placeNote !== "");

  const showError = (code: ErrorCode) => setError({ text: ERROR_WORDS[code] });

  function changePhoto(next: Photo | null) {
    setPhoto(next);
    setError(null);
    setDropped([]);
    setLook(next ? "looking" : "none");
    const run = next ? askLook(next) : Promise.resolve(null);
    lookRun.current = run;
    if (!next) return;
    void run.then((seen) => {
      // A newer photo has taken over.
      if (lookRun.current !== run) return;
      setLook(seen ?? "failed");
      if (seen && seen.kind !== "none" && seen.kind !== "unsure") {
        const guess = seen.kind;
        setKind((mine) => mine ?? guess);
      }
    });
  }

  async function takeMyPlace() {
    setPlaceBusy(true);
    setPlaceNote("");
    try {
      setPlace(await findMe());
    } catch {
      setPlaceNote("Aap ki jagah nahi mili. Naqshe par nishan lagayein ya neeche jagah likhein.");
    } finally {
      setPlaceBusy(false);
    }
  }

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    if (!photo) return showError("photo_missing");
    if (!kind) return showError("kind_missing");
    if (!placeDone) return showError("place_missing");

    setSending(true);
    setError(null);
    // The server adds any hazard Gemini saw, so give it a moment to finish looking.
    const seen = await Promise.race([
      lookRun.current,
      new Promise<null>((done) => setTimeout(done, LOOK_WAIT_MS, null)),
    ]);

    const body = new FormData();
    body.set("photo", photo.blob, "kachra.jpg");
    body.set("kind", kind);
    for (const { name } of seen?.recyclables ?? []) {
      if (!dropped.includes(name)) body.append("recyclables", name);
    }
    if (sharp) body.append("hazards", "sharp");
    if (place) {
      body.set("lat", String(place.lat));
      body.set("lng", String(place.lng));
      if (place.accuracy !== null) body.set("accuracy", String(place.accuracy));
    }
    body.set("nishani", nishani.trim());

    try {
      const response = await fetch("/api/piles", {
        method: "POST",
        body,
        signal: AbortSignal.timeout(60_000),
      });
      const answer = await response.json();
      if (!response.ok) return setError({ text: errorWords(answer.error) });
      setSent(answer.pile);
      window.scrollTo(0, 0);
    } catch {
      showError("busy");
    } finally {
      setSending(false);
    }
  }

  if (sent && photo) return <Sent pile={sent} photo={photo.url} />;

  return (
    <form className="split split-report" onSubmit={send} noValidate>
      <div className="report-photo dark split-stay">
        <h1 className={photo ? "sr-only" : undefined}>Kachra dikhayein</h1>
        <PhotoPicker
          photo={photo}
          disabled={sending}
          scanning={look === "looking"}
          onPhoto={changePhoto}
          onBad={() => showError("photo_bad")}
        />
      </div>

      <div className="report-form">
      <LookNote
        look={look}
        dropped={dropped}
        disabled={sending}
        onDrop={(name, drop) =>
          setDropped(drop ? [...dropped, name] : dropped.filter((other) => other !== name))
        }
      />

      <fieldset disabled={sending}>
        <legend>Ye kya hai?</legend>
        <div className="choices">
          {KINDS.map((value) => (
            <label key={value} className="choice">
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
              />
              {KIND_WORDS[value]}
            </label>
          ))}
        </div>
        {kind === "kachra" && (
          <label className="choice choice-extra">
            <input
              type="checkbox"
              checked={sharp}
              onChange={(event) => setSharp(event.target.checked)}
            />
            Is mein toota sheesha ya nokeeli cheez hai
          </label>
        )}
        {kind === "manhole" ? (
          <div className="danger" role="status">
            <p>
              <strong>Khatra. Door rahein aur bachon ko door rakhein.</strong> Pehle 1334 par
              batayein, phir yahan bhejein.
            </p>
            <a className="button button-danger" href="tel:1334">
              1334 par call karein
            </a>
          </div>
        ) : (
          kind !== null &&
          (kind !== "kachra" || sharp) && (
            <p className="danger" role="status">
              <strong>Is ko haath na lagayein.</strong> Ye sarkari idare ka kaam hai.
            </p>
          )
        )}
      </fieldset>

      <section aria-labelledby="place-title">
        <div className="place-top">
          <h2 id="place-title">Kahan hai?</h2>
          <button
            type="button"
            className="button button-quiet"
            onClick={takeMyPlace}
            disabled={placeBusy || sending}
          >
            {placeBusy ? "Thora intezar karein" : "Main yahin hoon"}
          </button>
        </div>
        <p className="hint" role="status">
          {placeNote ||
            (place === null
              ? "Ya naqshe ko daba kar nishan lagayein."
              : place.accuracy === null
                ? "Nishan lag gaya. Isay khench kar badal sakte hain."
                : `Jagah mil gayi, ${place.accuracy} meter tak ka farq ho sakta hai. Nishan khench kar theek karein.`)}
        </p>
        {mapFailed ? (
          <p className="hint">Naqsha nahi khula. Neeche jagah likh dein.</p>
        ) : (
          <StreetMap
            label="Naqsha: nishan lagane ke liye dabayein"
            pins={pins}
            onMove={(point) => {
              setPlace({ ...point, accuracy: null });
              setPlaceNote("");
            }}
            onFail={() => setMapFailed(true)}
          />
        )}
        <label className="field">
          Qareeb ki mashhoor jagah
          {landmarkNeeded && <span className="needed"> (zaroor likhein)</span>}
          <input
            type="text"
            value={nishani}
            maxLength={NISHANI_MAX}
            placeholder="Jaise: Noori Masjid ke saamne wali gali"
            disabled={sending}
            onChange={(event) => setNishani(event.target.value)}
          />
        </label>
      </section>

      <ErrorNote error={error} />
      <button className="button" type="submit" disabled={sending}>
        {sending ? "Bhej rahe hain, thora intezar karein" : "Bhejein"}
      </button>
      </div>
    </form>
  );
}

/** Shows the photo already on the phone, so nothing has to download again. */
function Sent({ pile, photo }: { pile: PublicPile; photo: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="split split-pile">
      <div className="pair pair-one dark split-stay">
        <figure>
          <img src={photo} alt="Aap ki bheji hui tasveer" />
        </figure>
      </div>
      <div className="panel dark">
        <h1 ref={heading} tabIndex={-1}>
          Bhej diya
        </h1>
        <p className="status">
          <Mark status={pile.status} />
        </p>
      {pile.volunteerOk ? (
        <>
          <p>Ab madadgar isay dekh sakte hain.</p>
          <Link className="button" href="/piles">
            Safai wali jagahein dekhein
          </Link>
        </>
      ) : (
        <AuthorityHelp pile={pile} />
      )}
      </div>
    </div>
  );
}
