import type { PileDetail } from "@/lib/kinds";
import { directionsUrl } from "@/lib/links";
import {
  KIND_WORDS,
  STATUS_WORDS,
  hoursLeftWords,
  leftWords,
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

export function PileView({ pile }: { pile: PileDetail }) {
  const last = pile.attempts.at(-1);
  const hasPoint = pile.lat !== null && pile.lng !== null;
  // Not where people must keep their hands off, and not once it is clean.
  const showReuse =
    pile.recyclables.length > 0 && pile.status !== "idara" && pile.status !== "saaf";

  return (
    <>
      <div className="split split-pile">
        <div className={`pair dark split-stay ${last ? "" : "pair-one"}`}>
          <figure>
            <img src={pile.photoUrl} alt={last ? "Safai se pehle" : KIND_WORDS[pile.kind]} />
            {last && <figcaption className="cap">Pehle</figcaption>}
          </figure>
          {last && (
            <figure>
              {/* The key stops the previous attempt's photo from staying while this one loads. */}
              <img key={last.photoUrl} src={last.photoUrl} alt="Safai ke baad" />
              <figcaption className="cap">Baad mein</figcaption>
            </figure>
          )}
          {pile.demo && <span className="cap cap-credit">Misaali tasveer, AI se bani</span>}
        </div>

        {/* A clean-up that is mine becomes a form, and forms are white. */}
        <div className={`panel ${pile.claim?.mine ? "paper" : "dark"}`}>
          <h1>{pile.nishani || KIND_WORDS[pile.kind]}</h1>
          <p className="status" role="status">
            <Mark status={pile.status} />
            {pile.demo && <span className="mark mark-demo">Misaali</span>}
          </p>
          {/* With an answer from Gemini the slip already says what is left. */}
          {pile.left.length > 0 && !last?.ai && (
            <p>
              <strong>Abhi baqi hai:</strong> {leftWords(pile.left)}
            </p>
          )}
          {last && !pile.claim?.mine && <Slip saidLeft={last.saidLeft} ai={last.ai} brief />}
          <Action pile={pile} />
        </div>
      </div>

      <div className="below">
        <div className="stack">
          {showReuse && (
            <section aria-labelledby="reuse-title">
              <h2 id="reuse-title">Dobara kaam aa sakta hai</h2>
              <ul className="reuse">
                {pile.recyclables.map((item) => (
                  <li key={item.name}>
                    <RecyclableWords item={item} />
                  </li>
                ))}
              </ul>
              <p className="hint">Inhein alag theli mein rakhein aur kabari ko dein.</p>
            </section>
          )}
          <section aria-labelledby="past-title">
            <h2 id="past-title">Ab tak kya hua</h2>
            <ol className="past">
              <li>Kachra dikhaya gaya, {timeWords(pile.createdAt).toLowerCase()}</li>
              {pile.attempts.map((attempt) => (
                <li key={attempt.at}>
                  <p>
                    <strong>{attempt.name}</strong> ne safai ki, {timeWords(attempt.at).toLowerCase()}
                  </p>
                  <p>
                    <Mark status={attempt.result} />
                  </p>
                  {attempt.left.length > 0 && <p>Baqi reh gaya: {leftWords(attempt.left)}</p>}
                  <p className="hint">
                    {attempt.ai
                      ? `Gali kehti hai: ${streetWords(attempt.ai).words}`
                      : "AI jaanch nahi hui"}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {hasPoint && (
          <section aria-labelledby="place-title">
            <h2 id="place-title">Jagah</h2>
            <StreetMap
              label="Naqsha: ye jagah"
              pins={[
                {
                  id: pile.id,
                  lat: pile.lat!,
                  lng: pile.lng!,
                  title: pile.nishani || KIND_WORDS[pile.kind],
                  note: STATUS_WORDS[pile.status],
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
              Raasta dekhein
            </a>
          </section>
        )}
      </div>
    </>
  );
}

function Action({ pile }: { pile: PileDetail }) {
  if (!pile.volunteerOk) return <AuthorityHelp pile={pile} />;
  if (pile.status === "saaf") {
    return (
      <p>
        <strong>Shukriya, {pile.attempts.at(-1)?.name}.</strong>
      </p>
    );
  }
  if (pile.claim?.mine) {
    return (
      <>
        <p>
          <strong>Ye safai aap ke naam hai.</strong> Aap ke paas abhi{" "}
          {hoursLeftWords(pile.claim.until)} hain.
        </p>
        <DoneForm id={pile.id} />
      </>
    );
  }
  if (pile.claim) {
    return (
      <p>
        <strong>Madadgar: {pile.claim.name}.</strong> Agar {hoursLeftWords(pile.claim.until)} mein
        safai na hui to koi aur le sakega.
      </p>
    );
  }
  return (
    <section aria-label="Ye safai lein">
      <ClaimHeat
        at={pile.lat !== null && pile.lng !== null ? { lat: pile.lat, lng: pile.lng } : null}
      />
      <ClaimForm id={pile.id} />
    </section>
  );
}
