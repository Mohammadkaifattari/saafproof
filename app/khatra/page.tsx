import type { Metadata } from "next";
import { OpenManhole } from "@/components/OpenManhole";
import { Title } from "@/lib/lang";

export const metadata: Metadata = { title: "Khula gutter | SaafProof" };

export default function OpenManholePage() {
  return (
    <main>
      <Title roman="Khula gutter" english="Open manhole" />
      <OpenManhole />
    </main>
  );
}
