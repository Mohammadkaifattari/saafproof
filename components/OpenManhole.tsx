"use client";

import Link from "next/link";
import { useT } from "@/lib/lang";

export function OpenManhole() {
  const t = useT();
  return (
    <>
      <div className="call">
        <div>
          <h1>{t("Khula gutter? Door rahein", "Open manhole? Stay away")}</h1>
          <a href="tel:1334" className="button">
            {t("Abhi call karein", "Call now")}
          </a>
          <p>
            {t(
              "Ye Karachi mein pani aur gutter ke sarkari idare ka number hai.",
              "This is the number of the water and sewer authority in Karachi.",
            )}
          </p>
        </div>
        <a href="tel:1334" aria-label={t("1334 par call karein", "Call 1334")}>
          <strong>1334</strong>
        </a>
      </div>

      <div className="below">
        <section aria-labelledby="now-title">
          <h2 id="now-title">{t("Jab tak madad aaye", "Until help comes")}</h2>
          <ul className="rules">
            <li>
              {t(
                "Bachon aur guzarne walon ko door rakhein.",
                "Keep children and people passing by away.",
              )}
            </li>
            <li>{t("Andar na jhankein aur na utrein.", "Do not look inside or climb in.")}</li>
            <li>
              {t(
                "Khud dhakkan lagane ki koshish na karein.",
                "Do not try to put the cover on yourself.",
              )}
            </li>
          </ul>
        </section>

        <section aria-labelledby="say-title">
          <h2 id="say-title">{t("Call par kya batayein", "What to say on the call")}</h2>
          <ul className="rules">
            <li>
              {t(
                "Gutter khula hai, dhakkan nahi hai ya toot gaya hai.",
                "The manhole is open, the cover is missing or broken.",
              )}
            </li>
            <li>
              {t(
                "Ilaqa, gali aur qareeb ki mashhoor jagah.",
                "The area, the street and a known place nearby.",
              )}
            </li>
          </ul>
          <p>
            {t(
              "Call ke baad jagah yahan bhi dikha dein, taake doosre log bach kar chalein.",
              "After the call, show the place here too, so that others can walk around it.",
            )}
          </p>
          <Link className="button button-quiet" href="/report">
            {t("Tasveer aur jagah bhejein", "Send a photo and the place")}
          </Link>
        </section>
      </div>
    </>
  );
}
