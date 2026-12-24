import type { Metadata, Viewport } from "next";
import "@fontsource-variable/overpass";
import "./globals.css";
import { BottomBar } from "@/components/BottomBar";

export const metadata: Metadata = {
  title: "SaafProof",
  description: "Kachra dikhayein, safai mein madad karein.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b5f5d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ur-Latn">
      <body>
        {children}
        <BottomBar />
      </body>
    </html>
  );
}
