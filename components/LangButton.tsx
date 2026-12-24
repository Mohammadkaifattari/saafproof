"use client";

import { useLang } from "@/lib/lang";

/** Says the language it changes to, in that language. */
export function LangButton() {
  const { lang, setLang } = useLang();
  return lang === "english" ? (
    <button type="button" className="lang" lang="ur-Latn" onClick={() => setLang("roman")}>
      Roman Urdu
    </button>
  ) : (
    <button type="button" className="lang" lang="en" onClick={() => setLang("english")}>
      English
    </button>
  );
}
