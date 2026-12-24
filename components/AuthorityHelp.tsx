import type { PublicPile } from "@/lib/kinds";
import { useT } from "@/lib/lang";
import { problemWords } from "@/lib/words";

/** Shown instead of a claim button when a place is not safe for volunteers. */
export function AuthorityHelp({ pile }: { pile: PublicPile }) {
  const t = useT();
  const openHole =
    pile.kind === "manhole" ||
    pile.hazards.includes("open_hole") ||
    pile.left.includes("dhakkan");
  return (
    <div className="danger">
      <p>
        <strong>{t("Khud saaf na karein.", "Do not clean this yourself.")}</strong>{" "}
        {t("Wajah:", "Reason:")} {t(...problemWords(pile))}.{" "}
        {openHole
          ? t("Foran 1334 par batayein.", "Call 1334 at once.")
          : t(
              "Neeche wala paighaam tayyar hai. Apne ilaqe ke sarkari idare ko bhej dein.",
              "The message below is ready. Send it to the authority for your area.",
            )}
      </p>
      {openHole ? (
        <a className="button button-danger" href="tel:1334">
          {t("1334 par call karein", "Call 1334")}
        </a>
      ) : (
        <a
          className="button button-danger"
          href={`https://wa.me/?text=${encodeURIComponent(messageFor(pile, t))}`}
          target="_blank"
          rel="noreferrer"
        >
          {t("WhatsApp par paighaam bhejein", "Send the message on WhatsApp")}
        </a>
      )}
    </div>
  );
}

function messageFor(pile: PublicPile, t: ReturnType<typeof useT>): string {
  const lines = [
    "Assalam o alaikum.",
    `${t("Yahan ye masla hai:", "There is a problem here:")} ${t(...problemWords(pile))}.`,
  ];
  if (pile.nishani) lines.push(`${t("Jagah:", "Place:")} ${pile.nishani}.`);
  if (pile.lat !== null && pile.lng !== null) {
    const lat = pile.lat.toFixed(5);
    const lng = pile.lng.toFixed(5);
    lines.push(
      `${t("Naqsha:", "Map:")} https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`,
    );
  }
  lines.push(t("Meherbani kar ke isay theek karwa dein.", "Please get it fixed."));
  return lines.join("\n");
}
