import type { Metadata } from "next";
import { ReportForm } from "@/components/ReportForm";

export const metadata: Metadata = { title: "Kachra dikhayein | SaafProof" };

export default function ReportPage() {
  return (
    <main>
      <ReportForm />
    </main>
  );
}
