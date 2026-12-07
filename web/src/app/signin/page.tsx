"use client";
import { useRouter } from "next/navigation";
import { useMe } from "@/components/AppShell";
import GoogleButton from "@/components/GoogleButton";
import DishArt from "@/components/DishArt";
import { clearApiCache, setGuest } from "@/lib/api";

export default function SignIn() {
  const router = useRouter();
  const { reload } = useMe();
  async function done(hasProfile: boolean) {
    await reload();
    router.replace(hasProfile ? "/" : "/onboarding");
  }
  return (
    <div className="onb" style={{ paddingBottom: 40 }}>
      <div className="row" style={{ gap: 10 }}><img src="/icon.svg" alt="" width={32} height={32} /><b>PlantPath</b></div>
      <div className="hero" style={{ margin: "24px 0", maxHeight: 240 }}><DishArt art="dal" hue="#E5B53B" title="Dal tadka with jeera rice" /></div>
      <div className="stack">
        <h1>Plant-based eating, made practical</h1>
        <p className="muted">Plan Indian meals at your own pace, cook from fully measured recipes, and keep an eye on the nutrients that matter. Sign in to keep your plan and logs on every device.</p>
        <GoogleButton onSignedIn={(r) => done(r.hasProfile)} />
        <button className="btn ghost" style={{ justifySelf: "start" }} onClick={async () => { setGuest(true); clearApiCache(); await reload(); router.replace("/onboarding"); }}>
          Try it without an account
        </button>
        <p className="tiny muted">As a guest, your data stays in this browser. Sign in later from Profile to keep it. We only use your Google name, email and photo to identify your account.</p>
      </div>
    </div>
  );
}
