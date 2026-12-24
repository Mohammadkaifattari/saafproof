import type { Metadata, Viewport } from "next";
import { Anton } from "next/font/google";
import "@fontsource-variable/overpass";
import "./globals.css";
import { BottomBar } from "@/components/BottomBar";
import { InstallNote } from "@/components/InstallNote";
import { SiteHeader } from "@/components/SiteHeader";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });

export const metadata: Metadata = {
  title: "SaafProof",
  description: "Kachra dikhayein, safai mein madad karein.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ur-Latn" className={anton.variable}>
      <body>
        <SiteHeader />
        {children}
        <InstallNote />
        <BottomBar />
      </body>
    </html>
  );
}
