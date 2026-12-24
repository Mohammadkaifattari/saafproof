import { useLang, useT } from "@/lib/lang";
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
  const t = useT();
  const english = useLang().lang === "english";
  const street = ai && streetWords(ai);
  const shown = ai?.items.filter((item) => item.haal !== "not_present") ?? [];

  const list = shown.length > 0 && (
    <ul>
      {shown.map(({ id, haal, wajah }) => (
        <li key={id}>
          <strong>
            {t(...SLIP_ITEM_WORDS[id])}:{" "}
            {t(...HAAL_WORDS[id === "dhakkan" ? "dhakkan" : "aam"][haal])}
          </strong>
          {/* Gemini writes this itself, and only in Roman Urdu. */}
          {wajah && english && <span className="hint">AI note, in Roman Urdu</span>}
          {wajah && <span lang="ur-Latn">{wajah}</span>}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="slip paper">
      <p className="voice">
        {t("Madadgar kehta hai:", "The volunteer says:")}{" "}
        <strong>
          {saidLeft.length ? t("thora kaam baqi", "some work left") : t("ho gaya", "done")}
        </strong>
      </p>
      {street && (
        <p className={street.clean ? "voice" : "voice voice-against"}>
          {t("Gali kehti hai:", "The street says:")} <strong>{t(...street.words)}</strong>
        </p>
      )}
      {!brief && list}
      {ai?.sameSpot === "unsure" && (
        <p>
          {t(
            "Pakka nahi ke dono tasveerein aik hi jagah ki hain.",
            "Not sure that both photos show the same place.",
          )}
        </p>
      )}
      <p className="hint">
        {ai
          ? `${
              saved
                ? t("Pehle se mehfooz AI jawab.", "Saved AI answer.")
                : t("AI ne dono tasveerein dekh kar bataya.", "The AI looked at both photos.")
            } ${t("AI se ghalti ho sakti hai.", "AI can be wrong.")}`
          : t("AI jaanch nahi hui", "Not checked by AI")}
      </p>
      {brief && list && (
        <details>
          <summary>{t("Poora jawab", "Full answer")}</summary>
          {list}
        </details>
      )}
    </div>
  );
}
