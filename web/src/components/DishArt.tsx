"use client";
import Image from "next/image";
import { photoLoader, recipePhoto } from "@/lib/recipePhotos";
import type { DishArt as Art } from "@/lib/types";

/**
 * Recipe picture. Shows the recipe's real photo when one is listed in recipePhotos
 * (pass `id`), otherwise an illustrated dish placeholder drawn from the recipe's own colour. Each art type suggests the dish
 * form: dal with tadka, curry, greens, rice, flatbread, porridge, bowl, ladoos, stew.
 */
export default function DishArt({ id, art, hue, title, className, sizes = "(max-width: 700px) 100vw, 360px", priority = false }:
  { id?: string; art: Art; hue: string; title: string; className?: string; sizes?: string; priority?: boolean }) {
  const photo = recipePhoto(id);
  if (photo) {
    return (
      <span className={`art photo ${className ?? ""}`}>
        <Image src={photo.src} loader={photoLoader(photo)} alt={title} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />
      </span>
    );
  }
  return <Illustration art={art} hue={hue} title={title} className={className} />;
}

function Illustration({ art, hue, title, className }: { art: Art; hue: string; title: string; className?: string }) {
  const id = `g${hue.replace("#", "")}${art}`;
  return (
    <svg className={`art ${className ?? ""}`} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label={`Illustration of ${title}`} style={{ display: "block", width: "100%", height: "100%", borderRadius: 12 }}>
      <defs>
        <radialGradient id={id} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity=".12" />
        </radialGradient>
      </defs>
      <rect width="160" height="100" fill="#EFE7D4" />
      <path d="M0 70 Q80 58 160 72 V100 H0z" fill="#E2D6BB" />
      {/* plate */}
      <ellipse cx="80" cy="58" rx="54" ry="30" fill="#C9BB9C" opacity=".45" />
      <ellipse cx="80" cy="54" rx="52" ry="30" fill="#FBF8F0" />
      <ellipse cx="80" cy="54" rx="42" ry="23" fill="#F1EADB" />
      {art === "flat" && (
        <>
          <ellipse cx="74" cy="54" rx="34" ry="17" fill={hue} />
          <ellipse cx="74" cy="54" rx="34" ry="17" fill={`url(#${id})`} />
          <path d="M48 52 q26 8 52 -2" stroke="#7a5a1f" strokeOpacity=".35" strokeWidth="2" fill="none" />
          <circle cx="62" cy="48" r="2.4" fill="#52765B" /><circle cx="84" cy="57" r="2.4" fill="#C2502F" /><circle cx="92" cy="49" r="2" fill="#52765B" />
          <circle cx="110" cy="46" r="7" fill="#52765B" /><circle cx="110" cy="46" r="4" fill="#7FA36A" />
        </>
      )}
      {(art === "dal" || art === "curry" || art === "green" || art === "stew") && (
        <>
          <ellipse cx="62" cy="54" rx="26" ry="15" fill="#FFFDF7" />
          <ellipse cx="62" cy="53" rx="22" ry="12" fill={hue} />
          <ellipse cx="62" cy="53" rx="22" ry="12" fill={`url(#${id})`} />
          {art === "dal" && <><circle cx="56" cy="50" r="1.8" fill="#7a3d12" /><circle cx="66" cy="55" r="1.8" fill="#7a3d12" /><circle cx="61" cy="49" r="1.5" fill="#C2502F" /><path d="M54 56 l6 -3" stroke="#52765B" strokeWidth="2" /></>}
          {art === "curry" && <><circle cx="55" cy="52" r="3.6" fill="#fff" opacity=".35" /><circle cx="66" cy="55" r="3.6" fill="#fff" opacity=".3" /><circle cx="63" cy="49" r="3" fill="#fff" opacity=".25" /><path d="M58 47 l4 2" stroke="#52765B" strokeWidth="2" /></>}
          {art === "green" && <><rect x="54" y="49" width="6" height="6" rx="1" fill="#F6EFDC" /><rect x="63" y="53" width="6" height="6" rx="1" fill="#F6EFDC" /><rect x="66" y="47" width="5" height="5" rx="1" fill="#F6EFDC" /></>}
          {art === "stew" && <><circle cx="56" cy="52" r="3" fill="#E8A23A" /><circle cx="67" cy="55" r="2.5" fill="#7FA36A" /><circle cx="64" cy="49" r="3" fill="#D9C38A" /></>}
          <ellipse cx="104" cy="54" rx="20" ry="12" fill={art === "dal" || art === "stew" ? "#FFFDF5" : "#E2C18A"} />
          {art === "dal" || art === "stew" ? (
            <g fill="#EDE6D2">{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={95 + (i % 3) * 8} cy={50 + Math.floor(i / 3) * 7} rx="3.4" ry="1.4" />)}</g>
          ) : (
            <><ellipse cx="104" cy="52" rx="17" ry="9" fill="#D8AE6B" /><path d="M92 52 q12 5 24 0" stroke="#A8772F" strokeOpacity=".5" fill="none" /></>
          )}
        </>
      )}
      {art === "rice" && (
        <>
          <ellipse cx="80" cy="52" rx="34" ry="18" fill={hue} />
          <ellipse cx="80" cy="52" rx="34" ry="18" fill={`url(#${id})`} />
          <g fill="#FFF8E6" opacity=".8">{Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={56 + (i * 37) % 48} cy={44 + (i * 13) % 17} rx="3" ry="1.2" transform={`rotate(${(i * 47) % 180} ${56 + (i * 37) % 48} ${44 + (i * 13) % 17})`} />)}</g>
          <circle cx="70" cy="50" r="2.4" fill="#7FA36A" /><circle cx="88" cy="56" r="2.4" fill="#E8A23A" /><circle cx="94" cy="47" r="2" fill="#7FA36A" />
        </>
      )}
      {(art === "porridge" || art === "bowl") && (
        <>
          <ellipse cx="80" cy="52" rx="32" ry="18" fill="#FFFDF7" />
          <ellipse cx="80" cy="51" rx="27" ry="14" fill={hue} />
          <ellipse cx="80" cy="51" rx="27" ry="14" fill={`url(#${id})`} />
          {art === "porridge" ? (
            <><ellipse cx="72" cy="48" rx="5" ry="2.4" fill="#F2DC8C" /><ellipse cx="82" cy="51" rx="5" ry="2.4" fill="#F2DC8C" /><circle cx="90" cy="47" r="2.2" fill="#8C5E4A" /><circle cx="76" cy="55" r="2" fill="#8C5E4A" /></>
          ) : (
            <><circle cx="70" cy="49" r="3.2" fill="#C2502F" /><circle cx="80" cy="54" r="3" fill="#7FA36A" /><circle cx="88" cy="48" r="3" fill="#E8C56A" /><circle cx="76" cy="46" r="2" fill="#5B3B2A" /><circle cx="92" cy="54" r="2" fill="#5B3B2A" /></>
          )}
        </>
      )}
      {art === "balls" && (
        <g>
          {[[64, 52], [80, 46], [96, 52], [72, 60], [88, 60]].map(([x, y], i) => (
            <g key={i}><circle cx={x} cy={y} r="9" fill={hue} /><circle cx={x} cy={y} r="9" fill={`url(#${id})`} />
              <circle cx={x - 3} cy={y - 2} r=".9" fill="#F5E9CB" /><circle cx={x + 2} cy={y + 2} r=".9" fill="#F5E9CB" /><circle cx={x + 3} cy={y - 3} r=".9" fill="#F5E9CB" /></g>
          ))}
        </g>
      )}
    </svg>
  );
}
