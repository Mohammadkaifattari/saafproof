"use client";

import { useEffect, useRef, useState } from "react";

/** The logo: a drain cover. It starts beside its hole, and slides shut and turns green when seen. */
export function Lid({ closes = false }: { closes?: boolean }) {
  const drawing = useRef<SVGSVGElement>(null);
  const [shut, setShut] = useState(false);

  useEffect(() => {
    if (!closes || !drawing.current) return;
    const watch = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        setShut(true);
        watch.disconnect();
      },
      { threshold: 1 },
    );
    watch.observe(drawing.current);
    return () => watch.disconnect();
  }, [closes]);

  return (
    <svg ref={drawing} className="lid" data-shut={shut} viewBox="0 0 64 64" aria-hidden="true">
      <circle className="lid-rim" cx="28" cy="36" r="25" />
      <circle className="lid-hole" cx="28" cy="36" r="20" />
      <g className="lid-cover">
        <circle className="lid-iron" cx="28" cy="36" r="20" />
        <circle className="lid-green" cx="28" cy="36" r="20" />
        <path className="lid-slots" d="M20 28h16M16 36h24M20 44h16" />
      </g>
    </svg>
  );
}
