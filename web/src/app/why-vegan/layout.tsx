import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Why plant-based?",
  description: "What veganism is, what is happening on the ground in India and the world, and four gentle paths to explore plant-based living: critical thinking, planet and health, compassion, and non-duality.",
};

export default function WhyVeganLayout({ children }: { children: React.ReactNode }) {
  return children;
}
