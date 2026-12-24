import type { Metadata } from "next";
import { PileList } from "@/components/PileList";

export const metadata: Metadata = { title: "Safai mein madad karein | SaafProof" };

export default function PilesPage() {
  return (
    <main>
      <PileList />
    </main>
  );
}
