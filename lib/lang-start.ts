export const LANG_KEY = "saafproof-zaban";
/** Tells React that the language has changed. */
export const LANG_EVENT = "saafproof:zaban";
/** The question on the home page. See components/LangQuestion.tsx */
export const ASK_ID = "zaban-sawal";

declare global {
  interface Window {
    chooseLang(lang: "roman" | "english"): void;
    askLang(): void;
  }
}

/**
 * Runs in the head, before anything is painted. The saved choice wins. The first time, a phone on
 * Karachi time gets Roman Urdu and every other one English, and the home page asks. All of it is
 * here and not in React, so that the question is there at once and its buttons work at once.
 *
 * The server always writes Roman Urdu, so for English the page waits, at most 2.5 seconds, until
 * the words are in.
 */
export const LANG_SCRIPT = `(function (page) {
  var timer;
  function wait() {
    page.dataset.wait = "";
    clearTimeout(timer);
    timer = setTimeout(function () { delete page.dataset.wait; }, 2500);
  }

  window.chooseLang = function (lang) {
    delete page.dataset.ask;
    page.lang = lang === "english" ? "en" : "ur-Latn";
    try { localStorage.setItem("${LANG_KEY}", lang); } catch (e) {}
    // React answers by cancelling the event. Before it has started, the words are still Roman Urdu.
    var started = !document.dispatchEvent(new CustomEvent("${LANG_EVENT}", { cancelable: true }));
    if (started) return;
    if (lang === "english") wait();
    else delete page.dataset.wait;
  };

  window.askLang = function () {
    var box = document.getElementById("${ASK_ID}");
    // A link to a part of the page goes straight there. The question can wait for the next visit.
    if (!box || box.open || !("ask" in page.dataset) || location.hash) return;
    box.showModal();
    box.focus();
  };
  // The box is filled by its form, so a click on the box itself was outside of it.
  document.addEventListener("click", function (e) {
    if (e.target.id === "${ASK_ID}") e.target.close();
  });
  // After a button, Escape or a click outside. Without a button the language stays as it is.
  document.addEventListener("close", function (e) {
    if (e.target.id !== "${ASK_ID}") return;
    chooseLang(e.target.returnValue || (page.lang === "en" ? "english" : "roman"));
  }, true);

  var lang;
  try {
    lang = localStorage.getItem("${LANG_KEY}");
    if (lang !== "roman" && lang !== "english") {
      // Only ask when the answer can be kept, or it would come back every time.
      localStorage.setItem("${LANG_KEY}", "");
      localStorage.removeItem("${LANG_KEY}");
      page.dataset.ask = "";
    }
  } catch (e) {}
  if (lang !== "roman" && lang !== "english") {
    try {
      lang = Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Karachi" ? "roman" : "english";
    } catch (e) {}
  }
  if (lang !== "english") return;
  page.lang = "en";
  wait();
})(document.documentElement)`;
