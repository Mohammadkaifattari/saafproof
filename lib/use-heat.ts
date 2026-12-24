"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Point } from "./browser";
import type { HeatAnswer } from "./heat";

/** Weather and nearby points for a place, or the city's weather when there is no place yet. */
export function useHeat(at: Point | null) {
  const [answer, setAnswer] = useState<HeatAnswer | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);
  // Rounded to about 100 metres, so the exact spot is never sent.
  const query = at ? `?lat=${at.lat.toFixed(3)}&lng=${at.lng.toFixed(3)}` : "";

  const load = useCallback(async () => {
    const turn = ++latest.current;
    setFailed(false);
    try {
      const response = await fetch(`/api/heat${query}`, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error("Heat failed");
      const next: HeatAnswer = await response.json();
      if (turn === latest.current) setAnswer(next);
    } catch {
      if (turn === latest.current) setFailed(true);
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  return { answer, failed, reload: load };
}

// The demo switch stays on while moving between pages, and ends when the tab is closed.
const KEY = "saafproof-demo-heat";
const listeners = new Set<() => void>();
let demoOn: boolean | undefined;

function readDemo(): boolean {
  if (demoOn === undefined) {
    try {
      demoOn = sessionStorage.getItem(KEY) === "1";
    } catch {
      demoOn = false;
    }
  }
  return demoOn;
}

function setDemo(on: boolean) {
  demoOn = on;
  try {
    sessionStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // Private mode: the switch still works until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useHeatDemo() {
  return [useSyncExternalStore(subscribe, readDemo, () => false), setDemo] as const;
}
