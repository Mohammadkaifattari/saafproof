import type { PublicPile } from "@/lib/kinds";
import { problemWords } from "@/lib/words";

/** Shown instead of a claim button when a place is not safe for volunteers. */
export function AuthorityHelp({ pile }: { pile: PublicPile }) {
  const openHole =
    pile.kind === "manhole" ||
    pile.hazards.includes("open_hole") ||
    pile.left.includes("dhakkan");
  return (
    <div className="danger">
      <p>
        <strong>Khud saaf na karein.</strong> Wajah: {problemWords(pile)}.{" "}
        {openHole
          ? "Foran 1334 par batayein."
          : "Neeche wala paighaam tayyar hai. Apne ilaqe ke sarkari idare ko bhej dein."}
      </p>
      {openHole ? (
        <a className="button button-danger" href="tel:1334">
          1334 par call karein
        </a>
      ) : (
        <a
          className="button button-danger"
          href={`https://wa.me/?text=${encodeURIComponent(messageFor(pile))}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp par paighaam bhejein
        </a>
      )}
    </div>
  );
}

function messageFor(pile: PublicPile): string {
  const lines = ["Assalam o alaikum.", `Yahan ye masla hai: ${problemWords(pile)}.`];
  if (pile.nishani) lines.push(`Jagah: ${pile.nishani}.`);
  if (pile.lat !== null && pile.lng !== null) {
    const lat = pile.lat.toFixed(5);
    const lng = pile.lng.toFixed(5);
    lines.push(
      `Naqsha: https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`,
    );
  }
  lines.push("Meherbani kar ke isay theek karwa dein.");
  return lines.join("\n");
}
