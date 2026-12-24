"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { findMe, type Point } from "@/lib/browser";
import type { PublicPile, Status } from "@/lib/kinds";
import { ERROR_WORDS,
  KIND_WORDS,
  STATUS_WORDS,
  distanceWords,
  leftWords,
  timeWords,
} from "@/lib/words";
import { Mark } from "./Mark";
import { StreetMap } from "./StreetMap";

const FILTERS: Status[] = ["open", "adhoora", "claimed", "saaf"];

export function PileList() {
  const [piles, setPiles] = useState<PublicPile[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [me, setMe] = useState<Point | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeNote, setPlaceNote] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [view, setView] = useState<"list" | "map">("list");
  const latest = useRef(0);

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
                status: pile.status,
                href: `/pile/${pile.id}`,
              },
            ],
      ),
    [shown],
  );

  return (
    <>
      <h1>Safai mein madad karein</h1>
      <button
        type="button"
        className="button button-quiet"
        onClick={sortNearMe}
        disabled={placeBusy}
      >
        {placeBusy ? "Thora intezar karein" : "Main yahin hoon"}
      </button>
      <p className="hint" role="status">
        {placeNote || (me ? "Sab se qareeb wali jagah pehle hai." : "Qareeb wali jagah pehle dekhne ke liye dabayein.")}
      </p>

      <div className="tools">
        <label className="field">
          Kaunsi jagahein?
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Status | "all")}
          >
            <option value="all">Sab</option>
            {FILTERS.map((status) => (
              <option key={status} value={status}>
                {STATUS_WORDS[status]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="button button-quiet"
          onClick={() => setView(view === "list" ? "map" : "list")}
        >
          {view === "list" ? "Naqsha dekhein" : "Tasveerein dekhein"}
        </button>
      </div>

      {failed ? (
        <div className="error" role="alert">
          <p>{ERROR_WORDS.busy}</p>
          <button type="button" className="button button-quiet" onClick={() => load(me)}>
            Dobara dekhein
          </button>
        </div>
      ) : piles === null ? (
        <p role="status">Thora intezar karein</p>
      ) : view === "map" ? (
        <>
          <StreetMap label="Naqsha: safai wali jagahein" pins={pins} me={me} />
          {pins.length < shown.length && (
            <p className="hint">
              {shown.length - pins.length} jagah naqshe par nahi, sirf tasveeron mein hai.
            </p>
          )}
        </>
      ) : shown.length === 0 ? (
        <div className="empty">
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
        <ul className="piles">
          {shown.map((pile) => (
            <li key={pile.id}>
              {/* No prefetch: it would load every pile on the list over mobile data. */}
              <Link href={`/pile/${pile.id}`} prefetch={false}>
                <img src={pile.thumbUrl} alt="" width={112} height={112} loading="lazy" />
                <div>
                  <h2>{pile.nishani || "Jagah naqshe par dekhein"}</h2>
                  <p>
                    <Mark status={pile.status} />
                    {pile.demo && <span className="mark mark-demo">Misal</span>}
                  </p>
                  {pile.left.length > 0 && <p>Abhi baqi hai: {leftWords(pile.left)}</p>}
                  {pile.distance !== null && <p>{distanceWords(pile.distance)}</p>}
                  <p className="hint">{timeWords(pile.createdAt)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
