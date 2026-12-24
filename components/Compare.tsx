"use client";

import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import { useT } from "@/lib/lang";
import flooded from "@/public/samples/gali-pani.jpg";
import clean from "@/public/samples/saaf.jpg";

// The same as in the story, so these two photos are already on the phone.
const SIZES = "max(100vw, 100vh)";

/** Two photos of one lane on top of each other. The line between them moves by finger or key. */
export function Compare({ children }: { children: ReactNode }) {
  const t = useT();
  const [at, setAt] = useState(60);
  return (
    <section className="compare" style={{ "--x": at / 100 } as CSSProperties}>
      <div className="compare-photos">
        <Image
          src={flooded}
          alt={t(
            "Pehle: gali mein gutter ka pani khara hai",
            "Before: sewer water standing in the street",
          )}
          fill
          sizes={SIZES}
        />
        <Image
          className="compare-after"
          src={clean}
          alt={t("Baad mein: wahi gali saaf hai", "After: the same street is clean")}
          fill
          sizes={SIZES}
        />
        <div className="compare-shade" />
        <span className="cap compare-pehle">{t("Pehle", "Before")}</span>
        <span className="cap compare-baad">{t("Baad mein", "After")}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          aria-label={t("Pehle aur baad ki tasveer milayein", "Compare the before and after photos")}
          onChange={(event) => setAt(Number(event.target.value))}
        />
        <div className="compare-line" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M8 6l-6 6 6 6M16 6l6 6-6 6M3 12h18" />
          </svg>
        </div>
        <span className="cap cap-credit">{t("Namoone ki tasveer, AI se bani", "Sample photo, made by AI")}</span>
      </div>
      <div className="compare-words">{children}</div>
    </section>
  );
}
