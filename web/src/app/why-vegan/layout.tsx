import type { Metadata } from "next";

// The serif (Lora) now loads in the root layout, so the whole app shares this page's look.

export const metadata: Metadata = {
  title: "Why plant-based?",
  description: "Plant-based living, the Indian way: what veganism is, what is happening on the ground in India and the world, and four paths to explore it: critical thinking, planet and health, compassion, and non-duality.",
};

export default function WhyVeganLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
