"use client";

import { useEffect, useState } from "react";
import { shrinkPhoto } from "@/lib/browser";
import { useT } from "@/lib/lang";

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
  const t = useT();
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
      {busy
        ? t("Thora intezar karein", "Please wait")
        : photo
          ? t("Tasveer badlein", "Change photo")
          : t("Tasveer lein", "Take a photo")}
    </label>
  );

  return (
    <div className="shot">
      {photo ? (
        <div className={`shot-view ${scanning ? "scan" : ""}`}>
          <img className="photo" src={photo.url} alt={t("Aap ki li hui tasveer", "The photo you took")} />
          {button}
        </div>
      ) : (
        button
      )}
      <label className="button button-quiet from-gallery">
        {input("gallery")}
        {t("Gallery se chunein", "Choose from gallery")}
      </label>
      <p className="hint">
        {t(
          "Logon ke chehre aur gaari ka number tasveer mein na aayein.",
          "Keep faces and car number plates out of the photo.",
        )}
      </p>
    </div>
  );
}
