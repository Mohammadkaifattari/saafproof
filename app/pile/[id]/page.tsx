import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PileView } from "@/components/PileView";
import { TryAgain } from "@/components/TryAgain";
import { readTokenHash } from "@/lib/browser-token";
import { connectDb } from "@/lib/db";
import type { PileDetail } from "@/lib/kinds";
import { Title } from "@/lib/lang";
import { Pile, type PileRow } from "@/lib/models";
import { toPileDetail } from "@/lib/piles";
import { errorName } from "@/lib/server";

export const metadata: Metadata = { title: "Safai ki jagah | SaafProof" };

async function loadPile(id: string): Promise<PileDetail | null | "failed"> {
  const tokenHash = await readTokenHash();
  try {
    await connectDb();
    const row = await Pile.findById(id).lean<PileRow>();
    return row && toPileDetail(row, tokenHash);
  } catch (error) {
    console.error("pile page failed:", errorName(error));
    return "failed";
  }
}

export default async function PilePage({ params }: { params: Promise<{ id: string }> }) {
  const pile = await loadPile((await params).id);
  if (pile === null) notFound();
  if (pile === "failed") {
    return (
      <main className="page">
        <TryAgain />
      </main>
    );
  }
  return (
    <main>
      <Title roman="Safai ki jagah" english="Place to clean" />
      <PileView pile={pile} now={Date.now()} />
    </main>
  );
}
