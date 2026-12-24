"use client";

import type { PileDetail } from "@/lib/kinds";
import { useT } from "@/lib/lang";
import { directionsUrl } from "@/lib/links";
import {
  KIND_WORDS,
  STATUS_WORDS,
  hoursLeftWords,
  leftWords,
  placeWords,
  streetWords,
  timeWords,
} from "@/lib/words";
import { AuthorityHelp } from "./AuthorityHelp";
import { ClaimForm } from "./ClaimForm";
import { ClaimHeat } from "./ClaimHeat";
import { DoneForm } from "./DoneForm";
import { RecyclableWords } from "./LookNote";
import { Mark } from "./Mark";
import { Slip } from "./Slip";
import { StreetMap } from "./StreetMap";

/** `now` comes from the server, so both sides write the same "2 ghante pehle". */
type Props = { pile: PileDetail; now: number };

export function PileView({ pile, now }: Props) {
  const t = useT();
  const last = pile.attempts.at(-1);
  const hasPoint = pile.lat !== null && pile.lng !== null;
  // Not where people must keep their hands off, and not once it is clean.
  const showReuse =
    pile.recyclables.length > 0 && pile.status !== "idara" && pile.status !== "saaf";

  return (
    <>
      <div className="split split-pile">
        <div className={`pair split-stay ${last ? "" : "pair-one"}`}>
          <figure>
            <img src={pile.photoUrl} alt={last ? t("Safai se pehle", "Before cleaning") : t(...KIND_WORDS[pile.kind])} />
            {last && <figcaption className="cap">{t("Pehle", "Before")}</figcaption>}
          </figure>
          {last && (
            <figure>
              {/* The key stops the previous attempt's photo from staying while this one loads. */}
              <img key={last.photoUrl} src={last.photoUrl} alt={t("Safai ke baad", "After cleaning")} />
              <figcaption className="cap">{t("Baad mein", "After")}</figcaption>
            </figure>
          )}
          {pile.demo && (
            <span className="cap cap-credit">
              {t("Misaali tasveer, AI se bani", "Sample photo, made by AI")}
            </span>
          )}
        </div>

        {/* A clean-up that is mine becomes a form, and forms are white. */}
        <div className={`panel ${pile.claim?.mine ? "paper" : "dark"}`}>
          <h1>{t(...placeWords(pile))}</h1>
          <p className="status" role="status">
            <Mark status={pile.status} />
            {pile.demo && <span className="mark mark-demo">{t("Misaali", "Sample")}</span>}
          </p>
          {/* With an answer from Gemini the slip already says what is left. */}
          {pile.left.length > 0 && !last?.ai && (
            <p>
              <strong>{t("Abhi baqi hai:", "Still there:")}</strong> {t(...leftWords(pile.left))}
            </p>
          )}
          {last && !pile.claim?.mine && <Slip saidLeft={last.saidLeft} ai={last.ai} brief />}
          <Action pile={pile} now={now} />
        </div>
      </div>

      <div className="below">
        <div className="stack">
          {showReuse && (
            <section aria-labelledby="reuse-title">
              <h2 id="reuse-title">{t("Dobara kaam aa sakta hai", "Can be recycled")}</h2>
              <ul className="reuse">
                {pile.recyclables.map((item) => (
                  <li key={item.name}>
                    <RecyclableWords item={item} />
                  </li>
                ))}
              </ul>
              <p className="hint">
                {t(
                  "Inhein alag theli mein rakhein aur kabari ko dein.",
                  "Put these in a separate bag and give them to a scrap dealer.",
                )}
              </p>
            </section>
          )}
          <section aria-labelledby="past-title">
            <h2 id="past-title">{t("Ab tak kya hua", "What happened so far")}</h2>
            <ol className="past">
              <li>
                {t("Kachra dikhaya gaya", "Garbage was reported")},{" "}
                {t(...timeWords(pile.createdAt, now)).toLowerCase()}
              </li>
              {pile.attempts.map((attempt) => (
                <li key={attempt.at}>
                  <p>
                    <strong>{attempt.name}</strong> {t("ne safai ki", "cleaned here")},{" "}
                    {t(...timeWords(attempt.at, now)).toLowerCase()}
                  </p>
                  <p>
                    <Mark status={attempt.result} />
                  </p>
                  {attempt.left.length > 0 && (
                    <p>
                      {t("Baqi reh gaya:", "Left behind:")} {t(...leftWords(attempt.left))}
                    </p>
                  )}
                  <p className="hint">
                    {attempt.ai
                      ? `${t("Gali kehti hai:", "The street says:")} ${t(...streetWords(attempt.ai).words)}`
                      : t("AI jaanch nahi hui", "Not checked by AI")}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {hasPoint && (
          <section aria-labelledby="place-title">
            <h2 id="place-title">{t("Jagah", "Place")}</h2>
            <StreetMap
              label={t("Naqsha: ye jagah", "Map: this place")}
              pins={[
                {
                  id: pile.id,
                  lat: pile.lat!,
                  lng: pile.lng!,
                  title: t(...placeWords(pile)),
                  note: t(...STATUS_WORDS[pile.status]),
                  look: pile.status,
                },
              ]}
            />
            <a
              className="button button-quiet"
              href={directionsUrl(pile.lat!, pile.lng!)}
              target="_blank"
              rel="noreferrer"
            >
              {t("Raasta dekhein", "Get directions")}
            </a>
          </section>
        )}
      </div>
    </>
  );
}

function Action({ pile, now }: Props) {
  const t = useT();
  if (!pile.volunteerOk) return <AuthorityHelp pile={pile} />;
  if (pile.status === "saaf") {
    return (
      <p>
        <strong>
          {t("Shukriya", "Thank you")}, {pile.attempts.at(-1)?.name}.
        </strong>
      </p>
    );
  }
  if (pile.claim?.mine) {
    return (
      <>
        <p>
          <strong>{t("Ye safai aap ke naam hai.", "This clean-up is yours.")}</strong>{" "}
          {t("Aap ke paas abhi", "You have")} {t(...hoursLeftWords(pile.claim.until, now))}{" "}
          {t("hain.", "left.")}
        </p>
        <DoneForm id={pile.id} />
      </>
    );
  }
  if (pile.claim) {
    return (
      <p>
        <strong>
          {t("Madadgar:", "Volunteer:")} {pile.claim.name}.
        </strong>{" "}
        {t("Agar", "If it is not cleaned in")} {t(...hoursLeftWords(pile.claim.until, now))}
        {t(" mein safai na hui to koi aur le sakega.", ", someone else can take it.")}
      </p>
    );
  }
  return (
    <section aria-label={t("Ye safai lein", "Take this clean-up")}>
      <ClaimHeat
        at={pile.lat !== null && pile.lng !== null ? { lat: pile.lat, lng: pile.lng } : null}
      />
      <ClaimForm id={pile.id} />
    </section>
  );
}
