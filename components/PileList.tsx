"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { findMe, type Point } from "@/lib/browser";
import type { PublicPile, Status } from "@/lib/kinds";
import { useT } from "@/lib/lang";
import { useWide } from "@/lib/use-wide";
import {
  ERROR_WORDS,
  STATUS_WORDS,
  distanceWords,
  leftWords,
  placeWords,
  timeWords,
  type Words,
} from "@/lib/words";
import { Mark } from "./Mark";
import { StreetMap } from "./StreetMap";

const FILTERS: { status: Status | "all"; words: Words }[] = [
  { status: "all", words: ["Sab", "All"] },
  { status: "open", words: ["Safai baqi", "Needs cleaning"] },
  { status: "adhoora", words: ["Thora kaam baqi", "Some work left"] },
  { status: "claimed", words: ["Safai ho rahi hai", "Being cleaned"] },
  { status: "saaf", words: ["Saaf ho gaya", "Clean now"] },
];

export function PileList() {
  const t = useT();
  const [piles, setPiles] = useState<PublicPile[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [me, setMe] = useState<Point | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeNote, setPlaceNote] = useState<Words | null>(null);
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
    setPlaceNote(null);
    try {
      const { lat, lng } = await findMe();
      await load({ lat, lng });
    } catch {
      setPlaceNote([
        "Aap ki jagah nahi mili. Abhi nayi jagahein pehle dikh rahi hain.",
        "We could not find where you are. The newest places are shown first.",
      ]);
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
                title: t(...placeWords(pile)),
                note: t(...STATUS_WORDS[pile.status]),
                look: pile.status,
                href: `/pile/${pile.id}`,
              },
            ],
      ),
    [shown, t],
  );

  return (
    <div className="split split-list">
      <div>
        <div className="list-top">
          <h1>{t("Kahan safai chahiye?", "What needs cleaning?")}</h1>
          <div className="list-tools">
            <button
              type="button"
              className="button button-quiet"
              onClick={sortNearMe}
              disabled={placeBusy}
            >
              {placeBusy ? t("Thora intezar karein", "Please wait") : t("Mere qareeb", "Near me")}
            </button>
            {!wide && (
              <button
                type="button"
                className="button button-quiet"
                onClick={() => setMapOpen(!mapOpen)}
              >
                {mapOpen ? t("Tasveerein dekhein", "See photos") : t("Naqsha dekhein", "See map")}
              </button>
            )}
          </div>
          <p className="hint" role="status">
            {placeNote
              ? t(...placeNote)
              : me && t("Sab se qareeb wali jagah pehle hai.", "The nearest place is first.")}
          </p>
          <div className="filters" role="group" aria-label={t("Kaunsi jagahein?", "Which places?")}>
            {FILTERS.map(({ status, words }) => (
              <button
                key={status}
                type="button"
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
              >
                {t(...words)}
              </button>
            ))}
          </div>
        </div>

        {failed ? (
          <div className="list-message">
            <div className="error" role="alert">
              <p>{t(...ERROR_WORDS.busy)}</p>
              <button type="button" className="button button-quiet" onClick={() => load(me)}>
                {t("Dobara dekhein", "Try again")}
              </button>
            </div>
          </div>
        ) : piles === null ? (
          <p className="list-message" role="status">
            {t("Thora intezar karein", "Please wait")}
          </p>
        ) : shown.length === 0 ? (
          <div className="list-message">
            <p>
              {piles.length === 0
                ? t("Abhi kisi ne kachra nahi dikhaya.", "Nobody has reported garbage yet.")
                : t("Is waqt aisi koi jagah nahi hai.", "There is no such place right now.")}
            </p>
            {piles.length === 0 && (
              <Link className="button" href="/report">
                {t("Kachra dikhayein", "Report garbage")}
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
                      <h2>
                        {pile.nishani
                          ? t(...placeWords(pile))
                          : t("Jagah naqshe par dekhein", "See the place on the map")}
                      </h2>
                      <p>
                        <Mark status={pile.status} />
                        {pile.demo && <span className="mark mark-demo">{t("Misaali", "Sample")}</span>}
                      </p>
                      <p className="hint">
                        {pile.distance === null
                          ? t(...timeWords(pile.createdAt))
                          : t(...distanceWords(pile.distance))}
                        {pile.left.length > 0 &&
                          `. ${t("Baqi:", "Left:")} ${t(...leftWords(pile.left))}`}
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
          <StreetMap
            label={t("Naqsha: safai wali jagahein", "Map: places to clean")}
            pins={pins}
            me={me}
            active={active}
          />
          {pins.length < shown.length && !wide && (
            <p className="list-message hint">
              {shown.length - pins.length}{" "}
              {t(
                "jagah naqshe par nahi, sirf tasveeron mein hai.",
                "not on the map, only in the photos.",
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
