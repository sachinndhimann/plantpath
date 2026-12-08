import type { Metadata } from "next";
import { Lora } from "next/font/google";

// Editorial serif for this page's headings only.
const lora = Lora({ weight: ["500", "600", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: "Why plant-based?",
  description: "Plant-based living, the Indian way: what veganism is, what is happening on the ground in India and the world, and four paths to explore it: critical thinking, planet and health, compassion, and non-duality.",
};

export default function WhyVeganLayout({ children }: { children: React.ReactNode }) {
  return <div className={lora.variable}>{children}</div>;
}
