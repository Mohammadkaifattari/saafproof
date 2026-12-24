"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { LANG_KEY } from "./lang-start";

export type Lang = "roman" | "english";

const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
  lang: "roman",
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  // The script in the head has already chosen, and wrote it on the page.
  const [lang, choose] = useState<Lang>(() =>
    typeof document !== "undefined" && document.documentElement.lang === "en" ? "english" : "roman",
  );

  useEffect(() => {
    document.documentElement.lang = lang === "english" ? "en" : "ur-Latn";
    delete document.documentElement.dataset.wait;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    choose(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Private mode: the choice still works until the page is closed.
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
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
