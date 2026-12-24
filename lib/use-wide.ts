"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 900px)";

function subscribe(listener: () => void) {
  const query = matchMedia(QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** True where the page has two sides. The same width as in globals.css. */
export const useWide = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => false,
  );
