import Link from "next/link";
import type { RecipePhoto } from "@/lib/recipePhotos";

/** Attribution line required by the photo's licence (author, licence, source, changes). */
export default function PhotoCredit({ photo }: { photo: RecipePhoto }) {
  if (photo.own) return <p className="photo-credit">Photo: {photo.author}</p>;
  return (
    <p className="photo-credit">
      Photo:{" "}
      {photo.sourceUrl ? <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">{photo.author}</a> : photo.author}
      {", "}
      {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license">{photo.license}</a> : photo.license}
      {photo.sourceUrl ? ", via Wikimedia Commons" : ""}
      {photo.modified ? `. ${photo.modified}.` : "."}{" "}
      <Link href="/credits">All photo credits</Link>
    </p>
  );
}
