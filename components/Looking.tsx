"use client";

import { useEffect, useState } from "react";

const LINES = [
  "Tasveerein mila rahe hain",
  "Dekh rahe hain ke jagah wahi hai",
  "Dekh rahe hain ke kachra kahan gaya",
  "Bas thora aur intezar karein",
];

/** The wait is 6 to 20 seconds, so the words move on to show that work is still going. */
export function Looking() {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setLine((now) => Math.min(now + 1, LINES.length - 1)), 4_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="note" role="status">
      <strong>{LINES[line]}</strong>
    </p>
  );
}
