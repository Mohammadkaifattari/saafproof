import type { AiView, ItemId } from "@/lib/marks";
import { HAAL_WORDS, SLIP_ITEM_WORDS, streetWords } from "@/lib/words";

type Props = {
  saidLeft: ItemId[];
  ai: AiView | null;
  saved?: boolean;
  /** Folds the list of things away, so the button under the slip stays on the first screen. */
  brief?: boolean;
};

/** Two voices on one slip: what the volunteer says, and what the photo of the street says. */
export function Slip({ saidLeft, ai, saved = false, brief = false }: Props) {
  const street = ai && streetWords(ai);
  const shown = ai?.items.filter((item) => item.haal !== "not_present") ?? [];

  const list = shown.length > 0 && (
    <ul>
      {shown.map(({ id, haal, wajah }) => (
        <li key={id}>
          <strong>
            {SLIP_ITEM_WORDS[id]}: {HAAL_WORDS[id === "dhakkan" ? "dhakkan" : "aam"][haal]}
          </strong>
          {wajah && <span>{wajah}</span>}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="slip paper">
      <p className="voice">
        Madadgar kehta hai: <strong>{saidLeft.length ? "thora kaam baqi" : "ho gaya"}</strong>
      </p>
      {street && (
        <p className={street.clean ? "voice" : "voice voice-against"}>
          Gali kehti hai: <strong>{street.words}</strong>
        </p>
      )}
      {!brief && list}
      {ai?.sameSpot === "unsure" && (
        <p>Pakka nahi ke dono tasveerein aik hi jagah ki hain.</p>
      )}
      <p className="hint">
        {ai
          ? `${saved ? "Pehle se mehfooz AI jawab." : "AI ne dono tasveerein dekh kar bataya."} AI se ghalti ho sakti hai.`
          : "AI jaanch nahi hui"}
      </p>
      {brief && list && (
        <details>
          <summary>Poora jawab</summary>
          {list}
        </details>
      )}
    </div>
  );
}
