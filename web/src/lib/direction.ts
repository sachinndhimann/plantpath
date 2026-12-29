import type { Slot } from "./types";

/** How plant-based a choice was, as the person logged it. */
export type PlantLevel = "all" | "most" | "some" | "none";
/** Against the person's own usual, never against 100%. */
export type Dir = "forward" | "steady" | "back";

export type Direction = {
  state: "no-baseline" | "early" | "ready"; trend: Dir | null; basis: "recent" | "start" | null; sinceStart: Dir | null;
  startLevel: PlantLevel | null; choices: number; needed: number; mix: Record<PlantLevel, number>; keeping: number | null;
  ifPlant: Dir | null;
  recent: { id: number; date: string; slot: Slot; label: string; plantLevel: PlantLevel | null; direction: Dir | null }[];
};

export const LEVELS: { value: PlantLevel; label: string; hint: string; start: string }[] = [
  { value: "all", label: "All plant-based", hint: "No dairy, egg, meat or honey", start: "Almost all plant-based" },
  { value: "most", label: "Mostly plant-based", hint: "A little ghee, curd or milk in it", start: "Mostly plant-based" },
  { value: "some", label: "Partly plant-based", hint: "Dairy, egg or meat was a main part", start: "Partly plant-based" },
  { value: "none", label: "Not plant-based this time", hint: "Worth logging too", start: "Rarely plant-based" },
];
export const LEVEL_LABEL = Object.fromEntries(LEVELS.map((l) => [l.value, l.label])) as Record<PlantLevel, string>;

export const DIR_LABEL: Record<Dir, string> = { forward: "Forward", steady: "Steady", back: "Step back" };
export const DIR_ICON: Record<Dir, string> = { forward: "up", steady: "arrow", back: "down" };

/** Shown right after logging. */
export const LOGGED: Record<Dir, string> = {
  forward: "Logged. A step forward from your usual.",
  steady: "Logged. In line with your usual.",
  back: "Logged honestly. That keeps your direction real.",
};
