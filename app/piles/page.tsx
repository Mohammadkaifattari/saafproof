import type { Metadata } from "next";
import { PileList } from "@/components/PileList";
import { Title } from "@/lib/lang";

export const metadata: Metadata = { title: "Safai mein madad karein | SaafProof" };

export default function PilesPage() {
  return (
    <main>
      <Title roman="Safai mein madad karein" english="Help clean up" />
      <PileList />
    </main>
  );
}
