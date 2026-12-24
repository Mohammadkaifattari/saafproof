"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { LANG_EVENT } from "./lang-start";

export type Lang = "roman" | "english";

const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
  lang: "roman",
  setLang: () => {},
});

// The language is kept on <html lang>. The script in the head writes it, also before React starts.
const read = (): Lang => (document.documentElement.lang === "en" ? "english" : "roman");

function subscribe(tell: () => void) {
  const changed = (event: Event) => {
    event.preventDefault();
    tell();
  };
  document.addEventListener(LANG_EVENT, changed);
  return () => document.removeEventListener(LANG_EVENT, changed);
}

const setLang = (lang: Lang) => window.chooseLang(lang);

export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, read, () => "roman");

  useEffect(() => {
    // The words on the page are now in the language of the page.
    if (lang === read()) delete document.documentElement.dataset.wait;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang]);
  return <LangContext value={value}>{children}</LangContext>;
}

const never = () => () => {};

export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  // The first pass has to match what the server wrote, which is always Roman Urdu.
  const started = useSyncExternalStore(never, () => true, () => false);
  return { lang: started ? lang : "roman", setLang } as const;
}

/** t("Bhejein", "Send") gives the words in the language that is on. */
export function useT() {
  const { lang } = useLang();
  return useCallback(
    (roman: string, english: string) => (lang === "english" ? english : roman),
    [lang],
  );
}

/** The name on the browser tab. Next.js writes the Roman Urdu one, sometimes after this has run. */
export function Title({ roman, english }: { roman: string; english: string }) {
  const t = useT();
  // A layout effect, so that it has stopped before the next page writes its own name.
  useLayoutEffect(() => {
    const name = `${t(roman, english)} | SaafProof`;
    // Only the text of the tag that is there: setting document.title could add a second tag.
    const write = () => {
      const tag = document.head.querySelector("title");
      if (tag && tag.textContent !== name) tag.textContent = name;
    };
    write();
    const watch = new MutationObserver(write);
    watch.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => watch.disconnect();
  }, [t, roman, english]);
  return null;
}
