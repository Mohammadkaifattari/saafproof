"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { useT } from "@/lib/lang";
import { askInstall, installLater, useInstall } from "@/lib/use-install";

/** Not on a single report: there the button to start cleaning is in the same place. */
const PAGES = ["/report", "/piles", "/garmi"];

/** On a phone, offers to install the app. The home page places it itself with `inPage`. */
export function InstallNote({ inPage = false }: { inPage?: boolean }) {
  const t = useT();
  const path = usePathname();
  const install = useInstall();
  const [steps, setSteps] = useState(false);
  if (install === "hidden" || !(inPage ? path === "/" : PAGES.includes(path))) return null;

  return (
    <aside className={`install dark ${inPage ? "install-home" : ""}`} aria-label={t("App install karein", "Install the app")}>
      <p role="status">
        {!steps || install === "ready" ? (
          <strong>
            {t("SaafProof ko phone mein app ki tarah rakhein.", "Keep SaafProof on your phone as an app.")}
          </strong>
        ) : install === "iphone" ? (
          <>
            {t("Share ka nishan dabayein, phir", "Press the Share sign, then")}{" "}
            <strong>Add to Home Screen</strong>.
          </>
        ) : (
          <>
            {t("Browser mein upar 3 nuqte dabayein, phir", "Press the 3 dots at the top of the browser, then")}{" "}
            <strong>Install app</strong> {t("ya", "or")} <strong>Add to Home screen</strong>.
          </>
        )}
      </p>
      <div>
        {(!steps || install === "ready") && (
          <button
            type="button"
            className="button button-quiet"
            onClick={() => (install === "ready" ? void askInstall() : setSteps(true))}
          >
            {t("Install karein", "Install")}
          </button>
        )}
        <button type="button" className="button button-quiet" onClick={installLater}>
          {steps && install !== "ready" ? t("Theek hai", "OK") : t("Abhi nahi", "Not now")}
        </button>
      </div>
    </aside>
  );
}
