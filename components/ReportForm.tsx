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
import { useT } from "@/lib/lang";
import { ERROR_WORDS, KIND_WORDS, errorWords, type ErrorCode, type Words } from "@/lib/words";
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
  const t = useT();
  const [photo, setPhoto] = usePhoto();
  const [kind, setKind] = useState<Kind | null>(null);
  const [sharp, setSharp] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeNote, setPlaceNote] = useState<Words | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [nishani, setNishani] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [sent, setSent] = useState<PublicPile | null>(null);
  const [look, setLook] = useState<LookState>("none");
  const [dropped, setDropped] = useState<string[]>([]);
  const lookRun = useRef<Promise<Look | null>>(Promise.resolve(null));

  const pins = useMemo(
    () =>
      place ? [{ id: "nishan", lat: place.lat, lng: place.lng, title: t("Nishan", "Pin") }] : [],
    [place, t],
  );
  const placeDone = place !== null || nishani.trim().length >= NISHANI_MIN;
  const landmarkNeeded = !place && (mapFailed || placeNote !== null);

  const showError = (code: ErrorCode) => setError({ words: ERROR_WORDS[code] });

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
    setPlaceNote(null);
    try {
      setPlace(await findMe());
    } catch {
      setPlaceNote([
        "Aap ki jagah nahi mili. Naqshe par nishan lagayein ya neeche jagah likhein.",
        "We could not find where you are. Put a pin on the map or write the place below.",
      ]);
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
      if (!response.ok) return setError({ words: errorWords(answer.error) });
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
      <div className="report-photo split-stay">
        <h1 className={photo ? "sr-only" : undefined}>{t("Kachra dikhayein", "Report garbage")}</h1>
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
        <legend>{t("Ye kya hai?", "What is it?")}</legend>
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
              {t(...KIND_WORDS[value])}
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
            {t(
              "Is mein toota sheesha ya nokeeli cheez hai",
              "It has broken glass or something sharp in it",
            )}
          </label>
        )}
        {kind === "manhole" ? (
          <div className="danger" role="status">
            <p>
              <strong>
                {t(
                  "Khatra. Door rahein aur bachon ko door rakhein.",
                  "Danger. Stay away and keep children away.",
                )}
              </strong>{" "}
              {t(
                "Pehle 1334 par batayein, phir yahan bhejein.",
                "Call 1334 first, then send it here.",
              )}
            </p>
            <a className="button button-danger" href="tel:1334">
              {t("1334 par call karein", "Call 1334")}
            </a>
          </div>
        ) : (
          kind !== null &&
          (kind !== "kachra" || sharp) && (
            <p className="danger" role="status">
              <strong>{t("Is ko haath na lagayein.", "Do not touch this.")}</strong>{" "}
              {t("Ye sarkari idare ka kaam hai.", "It is a job for the authority.")}
            </p>
          )
        )}
      </fieldset>

      <section aria-labelledby="place-title">
        <div className="place-top">
          <h2 id="place-title">{t("Kahan hai?", "Where is it?")}</h2>
          <button
            type="button"
            className="button button-quiet"
            onClick={takeMyPlace}
            disabled={placeBusy || sending}
          >
            {placeBusy ? t("Thora intezar karein", "Please wait") : t("Main yahin hoon", "I am here")}
          </button>
        </div>
        <p className="hint" role="status">
          {placeNote
            ? t(...placeNote)
            : place === null
              ? t("Ya naqshe ko daba kar nishan lagayein.", "Or press on the map to put a pin.")
              : place.accuracy === null
                ? t(
                    "Nishan lag gaya. Isay khench kar badal sakte hain.",
                    "The pin is there. You can drag it to move it.",
                  )
                : t(
                    `Jagah mil gayi, ${place.accuracy} meter tak ka farq ho sakta hai. Nishan khench kar theek karein.`,
                    `Place found. It can be up to ${place.accuracy} metres off. Drag the pin to correct it.`,
                  )}
        </p>
        {mapFailed ? (
          <p className="hint">
            {t(
              "Naqsha nahi khula. Neeche jagah likh dein.",
              "The map did not open. Write the place below.",
            )}
          </p>
        ) : (
          <StreetMap
            label={t("Naqsha: nishan lagane ke liye dabayein", "Map: press to put a pin")}
            pins={pins}
            onMove={(point) => {
              setPlace({ ...point, accuracy: null });
              setPlaceNote(null);
            }}
            onFail={() => setMapFailed(true)}
          />
        )}
        <label className="field">
          {t("Qareeb ki mashhoor jagah", "A known place nearby")}
          {landmarkNeeded && (
            <span className="needed"> {t("(zaroor likhein)", "(you must write this)")}</span>
          )}
          <input
            type="text"
            value={nishani}
            maxLength={NISHANI_MAX}
            placeholder={t(
              "Jaise: Noori Masjid ke saamne wali gali",
              "For example: street opposite Noori Masjid",
            )}
            disabled={sending}
            onChange={(event) => setNishani(event.target.value)}
          />
        </label>
      </section>

      <ErrorNote error={error} />
      <button className="button" type="submit" disabled={sending}>
        {sending
          ? t("Bhej rahe hain, thora intezar karein", "Sending, please wait")
          : t("Bhejein", "Send")}
      </button>
      </div>
    </form>
  );
}

/** Shows the photo already on the phone, so nothing has to download again. */
function Sent({ pile, photo }: { pile: PublicPile; photo: string }) {
  const t = useT();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="split split-pile">
      <div className="pair pair-one split-stay">
        <figure>
          <img src={photo} alt={t("Aap ki bheji hui tasveer", "The photo you sent")} />
        </figure>
      </div>
      <div className="panel dark">
        <h1 ref={heading} tabIndex={-1}>
          {t("Bhej diya", "Sent")}
        </h1>
        <p className="status">
          <Mark status={pile.status} />
        </p>
      {pile.volunteerOk ? (
        <>
          <p>{t("Ab madadgar isay dekh sakte hain.", "Volunteers can see it now.")}</p>
          <Link className="button" href="/piles">
            {t("Safai wali jagahein dekhein", "See places to clean")}
          </Link>
        </>
      ) : (
        <AuthorityHelp pile={pile} />
      )}
      </div>
    </div>
  );
}
