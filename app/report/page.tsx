import type { Metadata } from "next";
import { ReportForm } from "@/components/ReportForm";
import { Title } from "@/lib/lang";

export const metadata: Metadata = { title: "Kachra dikhayein | SaafProof" };

export default function ReportPage() {
  return (
    <main>
      <Title roman="Kachra dikhayein" english="Report garbage" />
      <ReportForm />
    </main>
  );
}
