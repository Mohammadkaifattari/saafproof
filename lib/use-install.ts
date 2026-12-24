"use client";

import { useSyncExternalStore } from "react";

/** Only Chrome and its relatives send this. TypeScript does not know it. */
type InstallEvent = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };
/** "ready" opens the phone's own question. The other two need the browser menu. */
type Install = "hidden" | "ready" | "android" | "iphone";

/** Until the tab is closed after "Abhi nahi", and for good once the app is on the phone. */
const LATER = "install-later";
const DONE = "install-done";

let offer: InstallEvent | null = null;
let gone = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

/** Storage can be switched off in the browser. Then the note is only hidden on this page. */
function store(change: () => void) {
  try {
    change();
  } catch {}
}

// Not in an effect: the browser can send this before the page has finished starting.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    offer = event as InstallEvent;
    // It is only sent when the app is not on the phone, so it may have been removed since.
    store(() => localStorage.removeItem(DONE));
    tell();
  });
  window.addEventListener("appinstalled", () => {
    offer = null;
    gone = true;
    store(() => localStorage.setItem(DONE, "1"));
    tell();
  });
}

function read(): Install {
  if (gone || matchMedia("(display-mode: standalone)").matches) return "hidden";
  try {
    if (sessionStorage.getItem(LATER) || localStorage.getItem(DONE)) return "hidden";
  } catch {}
  if (/iPhone|iPad/.test(navigator.userAgent)) return "iphone";
  if (!/Android/.test(navigator.userAgent)) return "hidden";
  return offer ? "ready" : "android";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useInstall = () => useSyncExternalStore(subscribe, read, () => "hidden" as const);

export async function askInstall() {
  const event = offer;
  // The browser lets each offer be used once.
  offer = null;
  const answer = await event?.prompt();
  if (answer?.outcome === "dismissed") installLater();
  else tell();
}

export function installLater() {
  gone = true;
  store(() => sessionStorage.setItem(LATER, "1"));
  tell();
}
