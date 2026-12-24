"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { askInstall, installLater, useInstall } from "@/lib/use-install";

/** Not on a single report: there the button to start cleaning is in the same place. */
const PAGES = ["/report", "/piles", "/garmi"];

/** On a phone, offers to install the app. The home page places it itself with `inPage`. */
export function InstallNote({ inPage = false }: { inPage?: boolean }) {
  const path = usePathname();
  const install = useInstall();
  const [steps, setSteps] = useState(false);
  if (install === "hidden" || !(inPage ? path === "/" : PAGES.includes(path))) return null;

  return (
    <aside className={`install dark ${inPage ? "install-home" : ""}`} aria-label="App install karein">
      <p role="status">
        {!steps || install === "ready" ? (
          <strong>SaafProof ko phone mein app ki tarah rakhein.</strong>
        ) : install === "iphone" ? (
          <>
            Share ka nishan dabayein, phir <strong>Add to Home Screen</strong>.
          </>
        ) : (
          <>
            Browser mein upar 3 nuqte dabayein, phir <strong>Install app</strong> ya{" "}
            <strong>Add to Home screen</strong>.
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
            Install karein
          </button>
        )}
        <button type="button" className="button button-quiet" onClick={installLater}>
          {steps && install !== "ready" ? "Theek hai" : "Abhi nahi"}
        </button>
      </div>
    </aside>
  );
}
