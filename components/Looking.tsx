"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/lang";
import type { Words } from "@/lib/words";

const LINES: Words[] = [
  ["Tasveerein mila rahe hain", "Comparing the photos"],
  ["Dekh rahe hain ke jagah wahi hai", "Checking that it is the same place"],
  ["Dekh rahe hain ke kachra kahan gaya", "Checking if the garbage is gone"],
  ["Bas thora aur intezar karein", "Just a little longer"],
];

/** The wait is 6 to 20 seconds, so the words move on to show that work is still going. */
export function Looking() {
  const t = useT();
  const [line, setLine] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setLine((now) => Math.min(now + 1, LINES.length - 1)), 4_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="note" role="status">
      <strong>{t(...LINES[line])}</strong>
    </p>
  );
}
