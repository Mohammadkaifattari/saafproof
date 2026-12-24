import type { Look, Recyclable } from "@/lib/kinds";
import { useLang, useT } from "@/lib/lang";
import { ERROR_WORDS, KIND_WORDS, MATERIAL_WORDS, hazardWords } from "@/lib/words";

export type LookState = "none" | "looking" | "failed" | Look;

type Props = {
  look: LookState;
  dropped: string[];
  disabled: boolean;
  onDrop: (name: string, drop: boolean) => void;
};

/** What Gemini saw in the report photo. The resident can correct it before sending. */
export function LookNote({ look, dropped, disabled, onDrop }: Props) {
  const t = useT();
  if (look === "none") return null;
  if (look === "looking") {
    return (
      <p className="note" role="status">
        <strong>{t("AI tasveer dekh raha hai.", "The AI is looking at the photo.")}</strong>{" "}
        {t("Aap aage barh sakte hain.", "You can go on.")}
      </p>
    );
  }
  if (look === "failed") {
    return (
      <p className="note" role="status">
        {t(...ERROR_WORDS.ai_busy)}
      </p>
    );
  }

  return (
    <section aria-labelledby="look-title">
      <h2 id="look-title">{t("Tasveer mein kya nazar aaya", "What the photo shows")}</h2>
      <p role="status">
        {look.kind === "none" ? (
          t(
            "AI ko is tasveer mein kachra nazar nahi aaya. Tasveer dobara dekh lein.",
            "The AI did not see any garbage in this photo. Look at the photo again.",
          )
        ) : look.kind === "unsure" ? (
          t(
            "AI ko samajh nahi aaya. Aap khud bata dein.",
            "The AI is not sure. Please choose yourself.",
          )
        ) : (
          <>
            {t("AI ko ye laga:", "The AI thinks it is:")}{" "}
            <strong>{t(...KIND_WORDS[look.kind])}</strong>.{" "}
            {t("Ghalat ho to neeche badal dein.", "If this is wrong, change it below.")}
          </>
        )}
      </p>
      {look.hazards.length > 0 && (
        <p className="danger">
          <strong>
            {t("Khatra nazar aaya:", "Danger seen:")} {t(...hazardWords(look.hazards))}.
          </strong>{" "}
          {t(
            "Haath na lagayein. Ye sarkari idare ka kaam hai.",
            "Do not touch it. This is a job for the authority.",
          )}
        </p>
      )}
      {look.recyclables.length > 0 && look.hazards.length === 0 && (
        <fieldset disabled={disabled}>
          <legend>{t("Dobara kaam aa sakta hai", "Can be recycled")}</legend>
          <div className="choices">
            {look.recyclables.map((item) => (
              <label key={item.name} className="choice">
                <input
                  type="checkbox"
                  checked={!dropped.includes(item.name)}
                  onChange={(event) => onDrop(item.name, !event.target.checked)}
                />
                <RecyclableWords item={item} />
              </label>
            ))}
          </div>
          <p className="hint">
            {t("Jo tasveer mein nahi hai us ka nishan hata dein.", "Untick what is not in the photo.")}
          </p>
        </fieldset>
      )}
    </section>
  );
}

/** Gemini names the things in Roman Urdu, so in English the material explains the name. */
export function RecyclableWords({ item }: { item: Recyclable }) {
  const t = useT();
  const english = useLang().lang === "english";
  const material = t(...MATERIAL_WORDS[item.material]);
  // "Gatta (gatta)" says the same thing twice, and so does "Kagaz (kaghaz)".
  const plain = (words: string) => words.toLowerCase().replaceAll("h", "");
  const known = plain(item.name).includes(plain(material));
  return (
    <span>
      <span lang={english ? "ur-Latn" : undefined}>{item.name}</span>
      {!known && ` (${material})`}
    </span>
  );
}
