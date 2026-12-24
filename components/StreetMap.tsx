"use client";

import type { DivIcon, LayerGroup, Map as LeafletMap, Marker } from "leaflet";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Point } from "@/lib/browser";
import type { PointType } from "@/lib/heat";
import { KARACHI, type Status } from "@/lib/kinds";
import { useT } from "@/lib/lang";

const CREDIT =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

export type MapPin = Point & { id: string; title: string; note?: string; look?: Status | PointType; href?: string };

type Props = {
  label: string;
  pins: MapPin[];
  me?: Point | null;
  /** The pin with this id is drawn bigger. */
  active?: string | null;
  /** When given, a tap or a drag moves the single pin. */
  onMove?: (point: Point) => void;
  /** When given, a tap reports the place and the pins stay where they are. */
  onTap?: (point: Point) => void;
  onFail?: () => void;
};

type Loaded = { L: typeof import("leaflet"); map: LeafletMap; layer: LayerGroup };

export function StreetMap({ label, pins, me, active = null, onMove, onTap, onFail }: Props) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, Marker>());
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const move = useEffectEvent((point: Point) => (onMove ?? onTap)?.(point));
  const failed = useEffectEvent(() => onFail?.());

  useEffect(() => {
    let map: LeafletMap | undefined;
    let gone = false;
    import("leaflet")
      .then(({ default: L }) => {
        if (gone || !box.current) return;
        map = L.map(box.current, { zoomControl: false }).setView([KARACHI.lat, KARACHI.lng], 11);
        map.attributionControl.setPrefix(false);
        L.control.zoom().addTo(map);
        let shown = 0;
        let missed = 0;
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: CREDIT,
        })
          .on("tileload", () => shown++)
          .on("tileerror", () => {
            if (++missed >= 4 && shown === 0) failed();
          })
          .addTo(map);
        map.on("click", (event) => {
          const { lat, lng } = event.latlng.wrap();
          move({ lat, lng });
        });
        setLoaded({ L, map, layer: L.layerGroup().addTo(map) });
      })
      .catch(() => {
        if (!gone) failed();
      });
    return () => {
      gone = true;
      map?.remove();
      setLoaded(null);
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    for (const [button, words] of [
      ["in", t("Qareeb se dekhein", "Look closer")],
      ["out", t("Door se dekhein", "Look from further away")],
    ]) {
      const link = loaded.map.getContainer().querySelector(`.leaflet-control-zoom-${button}`);
      link?.setAttribute("title", words);
      link?.setAttribute("aria-label", words);
    }
  }, [loaded, t]);

  const canMove = Boolean(onMove);
  useEffect(() => {
    if (!loaded) return;
    const { L, map, layer } = loaded;
    layer.clearLayers();
    markers.current.clear();
    const icon = (look?: MapPin["look"]): DivIcon =>
      L.divIcon({
        className: `map-pin ${look ? `map-pin-${look}` : ""}`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26],
      });

    for (const pin of pins) {
      const marker = L.marker([pin.lat, pin.lng], {
        icon: icon(pin.look),
        draggable: canMove,
        title: pin.title,
        alt: pin.title,
      }).addTo(layer);
      markers.current.set(pin.id, marker);
      if (canMove) {
        marker.on("dragend", () => {
          const { lat, lng } = marker.getLatLng().wrap();
          move({ lat, lng });
        });
      } else {
        // Built from text nodes: the landmark is typed by strangers and must never run as HTML.
        const note = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = pin.title;
        note.append(title);
        if (pin.note) note.append(document.createElement("br"), pin.note);
        if (pin.href) {
          const link = document.createElement("a");
          link.href = pin.href;
          link.textContent = t("Ye jagah dekhein", "See this place");
          note.append(document.createElement("br"), link);
        }
        marker.bindPopup(note);
      }
    }
    if (me) {
      L.circleMarker([me.lat, me.lng], {
        radius: 8,
        color: "#fff",
        weight: 3,
        fillColor: "#080f2b",
        fillOpacity: 1,
      })
        .bindTooltip(t("Aap yahan hain", "You are here"))
        .addTo(layer);
    }

    const points = [...pins, ...(me ? [me] : [])].map((p) => L.latLng(p.lat, p.lng));
    if (points.length === 1) {
      map.setView(points[0], Math.max(map.getZoom(), 16));
    } else if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 16 });
    }
  }, [loaded, pins, me, canMove, t]);

  useEffect(() => {
    for (const [id, marker] of markers.current) {
      marker.getElement()?.classList.toggle("map-pin-big", id === active);
      marker.setZIndexOffset(id === active ? 1000 : 0);
    }
  }, [loaded, pins, active, t]);

  return <div ref={box} className="street-map" role="region" aria-label={label} />;
}
