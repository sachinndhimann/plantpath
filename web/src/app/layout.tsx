import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

const roboto = Roboto({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-roboto" });

export const metadata: Metadata = {
  title: { default: "PlantPath", template: "%s · PlantPath" },
  description: "A practical plant-based food companion for Indian home cooking: plan meals, cook, track nutrition and discover products.",
  appleWebApp: { capable: true, title: "PlantPath", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#F7F4EC",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={roboto.variable}>
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
