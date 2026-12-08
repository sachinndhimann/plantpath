"use client";
import { useRouter } from "next/navigation";
import { useMe } from "@/components/AppShell";
import GoogleButton from "@/components/GoogleButton";
import DishArt from "@/components/DishArt";
import { clearApiCache, setGuest, useApi } from "@/lib/api";

export default function SignIn() {
  const router = useRouter();
  const { reload } = useMe();
  const { data: cfg } = useApi<{ guestAllowed: boolean }>("/auth/config");
  async function done(hasProfile: boolean) {
    await reload();
    router.replace(hasProfile ? "/" : "/onboarding");
  }
  return (
    <div className="onb" style={{ paddingBottom: 40 }}>
      <div className="row" style={{ gap: 10 }}><img src="/icon.svg" alt="" width={32} height={32} /><b className="brand-word">PlantPath</b></div>
      <div className="hero" style={{ margin: "24px 0", maxHeight: 240 }}><DishArt id="dal-tadka-rice" art="dal" hue="#E5B53B" title="Dal tadka with jeera rice" sizes="(max-width: 700px) 100vw, 480px" priority /></div>
      <div className="stack">
        <h1>Plant-based eating, made practical</h1>
        <p className="muted">Plan Indian meals at your own pace, cook from fully measured recipes, and keep an eye on the nutrients that matter. Sign in to keep your plan and logs on every device.</p>
        <GoogleButton onSignedIn={(r) => done(r.hasProfile)} />
        {cfg?.guestAllowed !== false && <button className="btn ghost" style={{ justifySelf: "start" }} onClick={async () => { setGuest(true); clearApiCache(); await reload(); router.replace("/onboarding"); }}>
          Try it without an account
        </button>}
        <p className="tiny muted">{cfg?.guestAllowed !== false && "As a guest, your data stays in this browser. Sign in later from Profile to keep it. "}We only use your Google name, email and photo to identify your account. <a href="/privacy">Privacy notice</a></p>
      </div>
    </div>
  );
}
