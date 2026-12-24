"use client";

import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import flooded from "@/public/samples/gali-pani.jpg";
import clean from "@/public/samples/saaf.jpg";

// The same as in the story, so these two photos are already on the phone.
const SIZES = "max(100vw, 100vh)";

/** Two photos of one lane on top of each other. The line between them moves by finger or key. */
export function Compare({ children }: { children: ReactNode }) {
  const [at, setAt] = useState(60);
  return (
    <section className="compare dark" style={{ "--x": at / 100 } as CSSProperties}>
      <div className="compare-photos">
        <Image src={flooded} alt="Pehle: gali mein gutter ka pani khara hai" fill sizes={SIZES} />
        <Image
          className="compare-after"
          src={clean}
          alt="Baad mein: wahi gali saaf hai"
          fill
          sizes={SIZES}
        />
        <div className="compare-shade" />
        <span className="cap compare-pehle">Pehle</span>
        <span className="cap compare-baad">Baad mein</span>
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          aria-label="Pehle aur baad ki tasveer milayein"
          onChange={(event) => setAt(Number(event.target.value))}
        />
        <div className="compare-line" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M8 6l-6 6 6 6M16 6l6 6-6 6M3 12h18" />
          </svg>
        </div>
        <span className="cap cap-credit">Misaali tasveer, AI se bani</span>
      </div>
      <div className="compare-words">{children}</div>
    </section>
  );
}
