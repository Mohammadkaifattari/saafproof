import type { Metadata, Viewport } from "next";
import { Anton } from "next/font/google";
import "@fontsource-variable/overpass";
import "./globals.css";
import { BottomBar } from "@/components/BottomBar";
import { InstallNote } from "@/components/InstallNote";
import { SiteHeader } from "@/components/SiteHeader";
import { LangProvider } from "@/lib/lang";
import { LANG_SCRIPT } from "@/lib/lang-start";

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
    // The script below may have changed lang before React starts.
    <html lang="ur-Latn" className={anton.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
      </head>
      <body>
        <LangProvider>
          <SiteHeader />
          {children}
          <InstallNote />
          <BottomBar />
        </LangProvider>
      </body>
    </html>
  );
}
