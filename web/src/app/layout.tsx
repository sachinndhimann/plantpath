import type { Metadata, Viewport } from "next";
import { Lora, Noto_Sans_Devanagari, Noto_Sans_Gurmukhi, Roboto } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

const roboto = Roboto({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-roboto" });
// Editorial serif for headings and big figures across the app (the "Why plant-based?" look).
const lora = Lora({ weight: ["500", "600", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif" });
// Hindi and Punjabi scripts. Not preloaded: the browser fetches them only when a page shows those letters.
const deva = Noto_Sans_Devanagari({ weight: ["400", "500", "700"], subsets: ["devanagari"], variable: "--font-deva", preload: false });
const guru = Noto_Sans_Gurmukhi({ weight: ["400", "500", "700"], subsets: ["gurmukhi"], variable: "--font-guru", preload: false });

export const metadata: Metadata = {
  title: { default: "PlantPath", template: "%s · PlantPath" },
  description: "A practical plant-based food companion for Indian home cooking: plan meals, cook, track nutrition and discover products.",
  appleWebApp: { capable: true, title: "PlantPath", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#F6F2E8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${roboto.variable} ${lora.variable} ${deva.variable} ${guru.variable}`}>
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
