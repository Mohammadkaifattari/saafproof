export const LANG_KEY = "saafproof-zaban";

/**
 * Runs in the head, before anything is painted. The choice made with the button wins. The first
 * time, a phone on Karachi time gets Roman Urdu and every other one English. The server always
 * writes Roman Urdu, so for English the page waits, at most 2.5 seconds, until the words are in.
 */
export const LANG_SCRIPT = `(function (page) {
  var lang;
  try { lang = localStorage.getItem("${LANG_KEY}"); } catch (e) {}
  if (lang !== "roman" && lang !== "english") {
    try {
      lang = Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Karachi" ? "roman" : "english";
    } catch (e) {}
  }
  if (lang !== "english") return;
  page.lang = "en";
  page.dataset.wait = "";
  setTimeout(function () { delete page.dataset.wait; }, 2500);
})(document.documentElement)`;
