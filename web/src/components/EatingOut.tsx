"use client";
import Icon from "./Icon";
import { useCity } from "./CityPicker";
import { shortCity } from "@/lib/city";

/** Vegan food nearby, through Zomato and Swiggy. We only open a search; nothing is scraped or guessed. */
export default function EatingOut() {
  const { city } = useCity();
  const where = city ? shortCity(city) : "near me";
  const find = (site: string) =>
    `https://www.google.com/search?q=${encodeURIComponent(`vegan restaurants ${where} site:${site}`)}`;
  return (
    <section className="card stack-sm" aria-labelledby="eatout-h">
      <div><span className="badge mustard">Eating out</span><h2 id="eatout-h" style={{ marginTop: 8 }}>Vegan food {city ? `in ${where}` : "near you"}</h2></div>
      <p className="small muted">Opens a search for vegan places on Zomato or Swiggy{city ? "" : ". Choose your city at the top of this page to narrow it"}. Then open the app and check delivery to your address.</p>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <a className="btn sm secondary" href={find("zomato.com")} target="_blank" rel="noopener noreferrer">Zomato <Icon name="arrow" size={14} /></a>
        <a className="btn sm secondary" href={find("swiggy.com")} target="_blank" rel="noopener noreferrer">Swiggy <Icon name="arrow" size={14} /></a>
      </div>
      <p className="tiny muted">Menus use &ldquo;vegan&rdquo; loosely. Ask about ghee, butter, paneer, honey and shared cooking, especially if you have an allergy. PlantPath doesn&apos;t check restaurants.</p>
    </section>
  );
}
