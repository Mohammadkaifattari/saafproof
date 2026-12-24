import type { Look, Recyclable } from "@/lib/kinds";
import { ERROR_WORDS, HAZARD_WORDS, KIND_WORDS, MATERIAL_WORDS } from "@/lib/words";

export type LookState = "none" | "looking" | "failed" | Look;

type Props = {
  look: LookState;
  dropped: string[];
  disabled: boolean;
  onDrop: (name: string, drop: boolean) => void;
};

/** What Gemini saw in the report photo. The resident can correct it before sending. */
export function LookNote({ look, dropped, disabled, onDrop }: Props) {
  if (look === "none") return null;
  if (look === "looking") {
    return (
      <p className="note" role="status">
        <strong>AI tasveer dekh raha hai.</strong> Aap aage barh sakte hain.
      </p>
    );
  }
  if (look === "failed") {
    return (
      <p className="note" role="status">
        {ERROR_WORDS.ai_busy}
      </p>
    );
  }

  return (
    <section aria-labelledby="look-title">
      <h2 id="look-title">Tasveer mein kya nazar aaya</h2>
      <p role="status">
        {look.kind === "none" ? (
          "AI ko is tasveer mein kachra nazar nahi aaya. Tasveer dobara dekh lein."
        ) : look.kind === "unsure" ? (
          "AI ko samajh nahi aaya. Aap khud bata dein."
        ) : (
          <>
            AI ko ye laga: <strong>{KIND_WORDS[look.kind]}</strong>. Ghalat ho to neeche badal dein.
          </>
        )}
      </p>
      {look.hazards.length > 0 && (
        <p className="danger">
          <strong>Khatra nazar aaya: {look.hazards.map((h) => HAZARD_WORDS[h]).join(", ")}.</strong>{" "}
          Haath na lagayein. Ye sarkari idare ka kaam hai.
        </p>
      )}
      {look.recyclables.length > 0 && look.hazards.length === 0 && (
        <fieldset disabled={disabled}>
          <legend>Dobara kaam aa sakta hai</legend>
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
          <p className="hint">Jo tasveer mein nahi hai us ka nishan hata dein.</p>
        </fieldset>
      )}
    </section>
  );
}

export function RecyclableWords({ item }: { item: Recyclable }) {
  const material = MATERIAL_WORDS[item.material];
  // "Gatta (gatta)" says the same thing twice, and so does "Kagaz (kaghaz)".
  const plain = (words: string) => words.toLowerCase().replaceAll("h", "");
  const known = plain(item.name).includes(plain(material));
  return <span>{known ? item.name : `${item.name} (${material})`}</span>;
}
