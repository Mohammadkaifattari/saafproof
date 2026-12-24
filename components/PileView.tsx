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

  return (
    <>
      <h1>{pile.nishani || KIND_WORDS[pile.kind]}</h1>
      <p role="status">
        <Mark status={pile.status} />
        {pile.demo && <span className="mark mark-demo">Misaali</span>}
      </p>
      {pile.left.length > 0 && (
        <p>
          <strong>Abhi baqi hai:</strong> {leftWords(pile.left)}
        </p>
      )}

      {last ? (
        <div className="pair">
          <figure>
            <img src={pile.photoUrl} alt="Safai se pehle" />
            <figcaption>Pehle</figcaption>
          </figure>
          <figure>
            {/* The key stops the previous attempt's photo from staying while this one loads. */}
            <img key={last.photoUrl} src={last.photoUrl} alt="Safai ke baad" />
            <figcaption>Baad mein</figcaption>
          </figure>
        </div>
      ) : (
        <img className="photo" src={pile.photoUrl} alt={KIND_WORDS[pile.kind]} />
      )}
      {last && <Slip saidLeft={last.saidLeft} ai={last.ai} />}
      <p className="hint">Kachra dikhaya gaya: {timeWords(pile.createdAt)}</p>

      {/* Not where people must keep their hands off, and not once it is clean. */}
      {pile.recyclables.length > 0 && pile.status !== "idara" && pile.status !== "saaf" && (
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

      <Action pile={pile} />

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

      {pile.attempts.length > 0 && (
        <section aria-labelledby="past-title">
          <h2 id="past-title">Ab tak ki safai</h2>
          <ol className="past">
            {pile.attempts.map((attempt) => (
              <li key={attempt.at}>
                <p>
                  <strong>{attempt.name}</strong>, {timeWords(attempt.at).toLowerCase()}
                </p>
                <p>
                  <Mark status={attempt.result} />
                </p>
                {attempt.left.length > 0 && <p>Baqi reh gaya: {leftWords(attempt.left)}</p>}
                {attempt.ai ? (
                  <p className="hint">Gali kehti hai: {streetWords(attempt.ai).words}</p>
                ) : (
                  <p className="hint">AI jaanch nahi hui</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

function Action({ pile }: { pile: PileDetail }) {
  if (!pile.volunteerOk) return <AuthorityHelp pile={pile} />;
  if (pile.status === "saaf") {
    return (
      <p className="note">
        <strong>Shukriya, {pile.attempts.at(-1)?.name}.</strong>
      </p>
    );
  }
  if (pile.claim?.mine) {
    return (
      <section>
        <p className="note">
          <strong>Ye safai aap ke naam hai.</strong> Aap ke paas abhi{" "}
          {hoursLeftWords(pile.claim.until)} hain.
        </p>
        <DoneForm id={pile.id} />
      </section>
    );
  }
  if (pile.claim) {
    return (
      <p className="note">
        <strong>Madadgar: {pile.claim.name}.</strong> Agar {hoursLeftWords(pile.claim.until)} mein
        safai na hui to koi aur le sakega.
      </p>
    );
  }
  return (
    <section aria-labelledby="claim-title">
      <h2 id="claim-title">Kya aap ye saaf karenge?</h2>
      <p>Dastane aur joote pehnein. Toota sheesha, sui ya gutter ka pani nazar aaye to ruk jayein.</p>
      <ClaimHeat
        at={pile.lat !== null && pile.lng !== null ? { lat: pile.lat, lng: pile.lng } : null}
      />
      <ClaimForm id={pile.id} />
    </section>
  );
}
