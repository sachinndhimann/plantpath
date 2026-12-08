import Link from "next/link";
import Image from "next/image";
import { allRecipePhotos } from "@/lib/recipePhotos";

/** Attribution for every recipe photo, as their open licences require. */
export default function CreditsPage() {
  const photos = allRecipePhotos();
  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <div className="page-head"><div><h1>Photo credits</h1>
        <p className="muted">Recipe photos come from Wikimedia Commons under open licences. We crop and resize them to fit the cards. Each photo shows a typical version of the dish, so yours may look a little different.</p></div></div>
      {photos.length === 0 && <p className="muted">No recipe photos yet.</p>}
      <ul className="stack-sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {photos.map(([id, p]) => (
          <li key={id} className="row" style={{ gap: 12, flexWrap: "nowrap", alignItems: "center" }}>
            <Link href={`/recipes/${id}`} style={{ position: "relative", width: 72, height: 54, borderRadius: 10, overflow: "hidden", flex: "none" }} aria-hidden tabIndex={-1}>
              <Image src={p.srcSmall ?? p.src} alt="" fill sizes="72px" unoptimized style={{ objectFit: "cover" }} />
            </Link>
            <span className="small">
              <Link href={`/recipes/${id}`}><b>{p.title ? p.title.replace(/\.(jpe?g|png|webp)$/i, "") : id}</b></Link><br />
              <span className="muted">
                {p.own ? <>Photo: {p.author}</> : <>
                  {p.sourceUrl ? <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer">{p.author}</a> : p.author}{" · "}
                  {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer license">{p.license}</a> : p.license}
                  {p.modified ? ` · ${p.modified}` : ""}
                </>}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="tiny muted">Recipes without a photo show an illustration until a properly licensed photo is available.</p>
    </div>
  );
}
