import type { MetadataRoute } from "next";

/** Lets a phone install SaafProof as an app. It opens at the report, not at the scroll story. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SaafProof",
    short_name: "SaafProof",
    description: "Kachra dikhayein, safai mein madad karein.",
    lang: "ur-Latn",
    start_url: "/report",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/app-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/app-512.png", sizes: "512x512", type: "image/png" },
      // Android cuts this one to its own shape, so the blue goes to the edges.
      { src: "/icons/app-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
