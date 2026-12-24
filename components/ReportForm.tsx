"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type SubmitEvent } from "react";
import { findMe, shrinkPhoto, type Point } from "@/lib/browser";
import { KINDS, NISHANI_MAX, NISHANI_MIN, type Kind, type PublicPile } from "@/lib/kinds";
import { ERROR_WORDS, KIND_WORDS, errorWords, type ErrorCode } from "@/lib/words";
import { Mark } from "./Mark";
import { StreetMap } from "./StreetMap";

type Place = Point & { accuracy: number | null };
type Photo = { blob: Blob; url: string };

export function ReportForm() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [kind, setKind] = useState<Kind | null>(null);
  const [sharp, setSharp] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeNote, setPlaceNote] = useState("");
  const [mapFailed, setMapFailed] = useState(false);
  const [nishani, setNishani] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ code: ErrorCode | null; text: string } | null>(null);
  const [sent, setSent] = useState<PublicPile | null>(null);
  const errorBox = useRef<HTMLParagraphElement>(null);

  // Give the preview's memory back when it is replaced or the page closes.
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);
  useEffect(() => {
    if (error) errorBox.current?.focus();
  }, [error]);

  const pins = useMemo(
    () => (place ? [{ id: "nishan", lat: place.lat, lng: place.lng, title: "Nishan" }] : []),
    [place],
  );
  const placeDone = place !== null || nishani.trim().length >= NISHANI_MIN;
  const landmarkNeeded = !place && (mapFailed || placeNote !== "");

  const showError = (code: ErrorCode) => setError({ code, text: ERROR_WORDS[code] });

  async function pickPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setPhotoBusy(true);
    setError(null);
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      showError("photo_bad");
    } finally {
      setPhotoBusy(false);
    }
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

    const body = new FormData();
    body.set("photo", photo.blob, "kachra.jpg");
    body.set("kind", kind);
    if (sharp) body.append("hazards", "sharp");
    if (place) {
      body.set("lat", String(place.lat));
      body.set("lng", String(place.lng));
      if (place.accuracy !== null) body.set("accuracy", String(place.accuracy));
    }
    body.set("nishani", nishani.trim());

    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/piles", {
        method: "POST",
        body,
        signal: AbortSignal.timeout(60_000),
      });
      const answer = await response.json();
      if (!response.ok) return setError({ code: null, text: errorWords(answer.error) });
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
    <form onSubmit={send} noValidate>
      <h1>Kachra dikhayein</h1>
      <Kerb
        steps={[
          { name: "Tasveer", done: photo !== null },
          { name: "Kya hai", done: kind !== null },
          { name: "Jagah", done: placeDone },
        ]}
      />

      <section aria-labelledby="photo-title">
        <h2 id="photo-title">Kachre ki tasveer</h2>
        {photo && <img className="photo" src={photo.url} alt="Aap ki li hui tasveer" />}
        <label className={photo ? "button button-quiet" : "button button-photo"}>
          <input
            className="hidden-input"
            type="file"
            accept="image/*"
            disabled={photoBusy || sending}
            onChange={(event) => pickPhoto(event.currentTarget)}
          />
          {photoBusy ? "Thora intezar karein" : photo ? "Tasveer badlein" : "Tasveer lein"}
        </label>
        <p className="hint">Logon ke chehre aur gaari ka number tasveer mein na aayein.</p>
      </section>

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
        <h2 id="place-title">Jagah</h2>
        <button
          type="button"
          className="button button-quiet"
          onClick={takeMyPlace}
          disabled={placeBusy || sending}
        >
          {placeBusy ? "Thora intezar karein" : "Main yahin hoon"}
        </button>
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

      {error && (
        <p className="error" role="alert" tabIndex={-1} ref={errorBox}>
          {error.text}
        </p>
      )}
      <button className="button" type="submit" disabled={sending || photoBusy}>
        {sending ? "Bhej rahe hain, thora intezar karein" : "Bhejein"}
      </button>
    </form>
  );
}

/** Three kerb stones, painted as each part of the report is done. */
function Kerb({ steps }: { steps: { name: string; done: boolean }[] }) {
  return (
    <ol className="kerb" aria-label="Kya ho gaya">
      {steps.map((step) => (
        <li key={step.name} className={step.done ? "kerb-done" : undefined}>
          {step.name}
          <span className="sr-only">{step.done ? ": ho gaya" : ": baqi hai"}</span>
        </li>
      ))}
    </ol>
  );
}

/** Shows the photo already on the phone, so nothing has to download again. */
function Sent({ pile, photo }: { pile: PublicPile; photo: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  if (pile.volunteerOk) {
    return (
      <div className="sent">
        <h1 ref={heading} tabIndex={-1}>
          Bhej diya
        </h1>
        <img className="photo" src={photo} alt="Aap ki bheji hui tasveer" />
        <p>
          <Mark status={pile.status} />
        </p>
        <p>Ab madadgar isay dekh sakte hain.</p>
        <Link className="button" href="/piles">
          Safai wali jagahein dekhein
        </Link>
      </div>
    );
  }
  return (
    <div className="sent">
      <h1 ref={heading} tabIndex={-1}>
        Bhej diya
      </h1>
      <img className="photo" src={photo} alt="Aap ki bheji hui tasveer" />
      <p>
        <Mark status={pile.status} />
      </p>
      <div className="danger">
        <p>
          <strong>Khud saaf na karein.</strong>{" "}
          {pile.kind === "manhole"
            ? "Foran 1334 par batayein."
            : "Neeche wala paighaam tayyar hai. Apne ilaqe ke sarkari idare ko bhej dein."}
        </p>
        {pile.kind === "manhole" ? (
          <a className="button button-danger" href="tel:1334">
            1334 par call karein
          </a>
        ) : (
          <a
            className="button button-danger"
            href={`https://wa.me/?text=${encodeURIComponent(messageFor(pile))}`}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp par paighaam bhejein
          </a>
        )}
      </div>
    </div>
  );
}

function messageFor(pile: PublicPile): string {
  const lines = ["Assalam o alaikum.", `Yahan ye masla hai: ${KIND_WORDS[pile.kind]}.`];
  if (pile.nishani) lines.push(`Jagah: ${pile.nishani}.`);
  if (pile.lat !== null && pile.lng !== null) {
    const at = `${pile.lat.toFixed(5)}/${pile.lng.toFixed(5)}`;
    const [lat, lng] = at.split("/");
    lines.push(`Naqsha: https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${at}`);
  }
  lines.push("Meherbani kar ke isay saaf karwa dein.");
  return lines.join("\n");
}
