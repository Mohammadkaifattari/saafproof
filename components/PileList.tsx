"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { findMe, type Point } from "@/lib/browser";
import type { PublicPile, Status } from "@/lib/kinds";
import { useWide } from "@/lib/use-wide";
import {
  ERROR_WORDS,
  KIND_WORDS,
  STATUS_WORDS,
  distanceWords,
  leftWords,
  timeWords,
} from "@/lib/words";
import { Mark } from "./Mark";
import { StreetMap } from "./StreetMap";

const FILTERS: { status: Status | "all"; words: string }[] = [
  { status: "all", words: "Sab" },
  { status: "open", words: "Safai baqi" },
  { status: "adhoora", words: "Thora kaam baqi" },
  { status: "claimed", words: "Safai ho rahi hai" },
  { status: "saaf", words: "Saaf ho gaya" },
];

export function PileList() {
  const [piles, setPiles] = useState<PublicPile[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [me, setMe] = useState<Point | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeNote, setPlaceNote] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [mapOpen, setMapOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const latest = useRef(0);
  // On a wide screen the list and the map are both there. On a phone it is one or the other.
  const wide = useWide();
  const showMap = wide || mapOpen;
  const showList = wide || !mapOpen;

  const load = useCallback(async (at: Point | null): Promise<void> => {
    const turn = ++latest.current;
    setFailed(false);
    try {
      // Rounded to about 100 metres: enough to sort by distance without sending the exact spot.
      const query = at ? `?lat=${at.lat.toFixed(3)}&lng=${at.lng.toFixed(3)}` : "";
      const response = await fetch(`/api/piles${query}`, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error("List failed");
      const answer = await response.json();
      if (turn !== latest.current) return;
      setPiles(answer.piles);
      setMe(at);
    } catch {
      if (turn === latest.current) setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load(null);
  }, [load]);

  async function sortNearMe() {
    setPlaceBusy(true);
    setPlaceNote("");
    try {
      const { lat, lng } = await findMe();
      await load({ lat, lng });
    } catch {
      setPlaceNote("Aap ki jagah nahi mili. Abhi nayi jagahein pehle dikh rahi hain.");
    } finally {
      setPlaceBusy(false);
    }
  }

  const shown = useMemo(
    () => (piles ?? []).filter((pile) => filter === "all" || pile.status === filter),
    [piles, filter],
  );
  const pins = useMemo(
    () =>
      shown.flatMap((pile) =>
        pile.lat === null || pile.lng === null
          ? []
          : [
              {
                id: pile.id,
                lat: pile.lat,
                lng: pile.lng,
                title: pile.nishani || KIND_WORDS[pile.kind],
                note: STATUS_WORDS[pile.status],
                look: pile.status,
                href: `/pile/${pile.id}`,
              },
            ],
      ),
    [shown],
  );

  return (
    <div className="split split-list">
      <div className="dark">
        <div className="list-top">
          <h1>Kahan safai chahiye?</h1>
          <div className="list-tools">
            <button
              type="button"
              className="button button-quiet"
              onClick={sortNearMe}
              disabled={placeBusy}
            >
              {placeBusy ? "Thora intezar karein" : "Mere qareeb"}
            </button>
            {!wide && (
              <button
                type="button"
                className="button button-quiet"
                onClick={() => setMapOpen(!mapOpen)}
              >
                {mapOpen ? "Tasveerein dekhein" : "Naqsha dekhein"}
              </button>
            )}
          </div>
          <p className="hint" role="status">
            {placeNote || (me && "Sab se qareeb wali jagah pehle hai.")}
          </p>
          <div className="filters" role="group" aria-label="Kaunsi jagahein?">
            {FILTERS.map(({ status, words }) => (
              <button
                key={status}
                type="button"
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
              >
                {words}
              </button>
            ))}
          </div>
        </div>

        {failed ? (
          <div className="list-message">
            <div className="error" role="alert">
              <p>{ERROR_WORDS.busy}</p>
              <button type="button" className="button button-quiet" onClick={() => load(me)}>
                Dobara dekhein
              </button>
            </div>
          </div>
        ) : piles === null ? (
          <p className="list-message" role="status">
            Thora intezar karein
          </p>
        ) : shown.length === 0 ? (
          <div className="list-message">
            <p>
              {piles.length === 0
                ? "Abhi kisi ne kachra nahi dikhaya."
                : "Is waqt aisi koi jagah nahi hai."}
            </p>
            {piles.length === 0 && (
              <Link className="button" href="/report">
                Kachra dikhayein
              </Link>
            )}
          </div>
        ) : (
          showList && (
            <ul className="piles">
              {shown.map((pile) => (
                <li key={pile.id}>
                  {/* No prefetch: it would load every pile on the list over mobile data. */}
                  <Link
                    href={`/pile/${pile.id}`}
                    prefetch={false}
                    onMouseEnter={() => setActive(pile.id)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(pile.id)}
                    onBlur={() => setActive(null)}
                  >
                    <img src={pile.thumbUrl} alt="" width={164} height={146} loading="lazy" />
                    <div>
                      <h2>{pile.nishani || "Jagah naqshe par dekhein"}</h2>
                      <p>
                        <Mark status={pile.status} />
                        {pile.demo && <span className="mark mark-demo">Misaali</span>}
                      </p>
                      <p className="hint">
                        {pile.distance === null
                          ? timeWords(pile.createdAt)
                          : distanceWords(pile.distance)}
                        {pile.left.length > 0 && `. Baqi: ${leftWords(pile.left)}`}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )
        )}
      </div>

      {showMap && !failed && piles !== null && (
        <div className="split-stay">
          <StreetMap label="Naqsha: safai wali jagahein" pins={pins} me={me} active={active} />
          {pins.length < shown.length && !wide && (
            <p className="list-message hint">
              {shown.length - pins.length} jagah naqshe par nahi, sirf tasveeron mein hai.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
