import type { Metadata } from "next";
import { HeatView } from "@/components/HeatView";

export const metadata: Metadata = { title: "Garmi aur pani | SaafProof" };

export default function HeatPage() {
  return (
    <main>
      <HeatView />
    </main>
  );
}
