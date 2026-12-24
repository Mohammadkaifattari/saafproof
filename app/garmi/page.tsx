import type { Metadata } from "next";
import { HeatView } from "@/components/HeatView";

export const metadata: Metadata = { title: "Garmi aur pani | SaafProof" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** A clean-up page links here with its own place. Anything that is not a place is ignored. */
export default async function HeatPage({ searchParams }: Props) {
  const { lat, lng } = await searchParams;
  const at = { lat: Number.parseFloat(String(lat)), lng: Number.parseFloat(String(lng)) };
  const known = Math.abs(at.lat) <= 90 && Math.abs(at.lng) <= 180;
  return (
    <main>
      <HeatView start={known ? at : null} />
    </main>
  );
}
