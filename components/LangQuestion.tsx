"use client";

import { useLayoutEffect } from "react";
import { ASK_ID } from "@/lib/lang-start";

/**
 * Asks for the language, once, on the home page. What the buttons do is in lib/lang-start.ts, and
 * home.css fills the button that suits the time zone.
 */
export function LangQuestion() {
  // For someone who comes from another page of the app: there the script below does not run.
  useLayoutEffect(() => window.askLang(), []);

  return (
    <>
      {/* The script opens it before React starts, so the open attribute is not in React's copy. */}
      <dialog
        id={ASK_ID}
        className="ask"
        aria-labelledby="ask-title"
        tabIndex={-1}
        suppressHydrationWarning
      >
        <form method="dialog">
          <h2 id="ask-title" lang="ur-Latn">
            Zaban chunein
          </h2>
          <p lang="en">Choose your language</p>
          <button className="button" value="roman" lang="ur-Latn">
            Roman Urdu
          </button>
          <button className="button" value="english" lang="en">
            English
          </button>
        </form>
      </dialog>
      <script
        // Only the server's copy has to run. Another type keeps React quiet about the script tag.
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: "askLang()" }}
      />
    </>
  );
}
