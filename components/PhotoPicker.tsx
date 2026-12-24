"use client";

import { useEffect, useState } from "react";
import { shrinkPhoto } from "@/lib/browser";

export type Photo = { blob: Blob; url: string };

/** Holds one photo and gives its memory back when it is replaced or the page closes. */
export function usePhoto() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);
  return [photo, setPhoto] as const;
}

type Props = {
  photo: Photo | null;
  disabled: boolean;
  scanning?: boolean;
  onPhoto: (photo: Photo | null) => void;
  onBad: () => void;
};

export function PhotoPicker({ photo, disabled, scanning = false, onPhoto, onBad }: Props) {
  const [busy, setBusy] = useState(false);

  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setBusy(true);
    onPhoto(null);
    try {
      const blob = await shrinkPhoto(file);
      onPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      onBad();
    } finally {
      setBusy(false);
    }
  }

  const input = (from: "camera" | "gallery") => (
    <input
      className="hidden-input"
      type="file"
      accept="image/*"
      // A phone opens the back camera at once. A computer ignores this and shows its files.
      capture={from === "camera" ? "environment" : undefined}
      disabled={busy || disabled}
      onChange={(event) => pick(event.currentTarget)}
    />
  );
  const button = (
    <label className="button">
      {input("camera")}
      {busy ? "Thora intezar karein" : photo ? "Tasveer badlein" : "Tasveer lein"}
    </label>
  );

  return (
    <div className="shot">
      {photo ? (
        <div className={`shot-view ${scanning ? "scan" : ""}`}>
          <img className="photo" src={photo.url} alt="Aap ki li hui tasveer" />
          {button}
        </div>
      ) : (
        button
      )}
      <label className="button button-quiet from-gallery">
        {input("gallery")}
        Gallery se chunein
      </label>
      <p className="hint">Logon ke chehre aur gaari ka number tasveer mein na aayein.</p>
    </div>
  );
}
