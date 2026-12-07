"use client";
import Link from "next/link";
import { useState } from "react";
import { useMe } from "@/components/AppShell";
import Icon from "@/components/Icon";
import { Callout, ErrorState, LoadingBlock, useToast } from "@/components/ui";
import { api, clearApiCache, useApi } from "@/lib/api";
import type { Billing } from "@/lib/types";

type Interval = "monthly" | "yearly";
type CheckoutResult = { razorpay_payment_id: string; razorpay_subscription_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: () => void) => void };

/** Razorpay Checkout is loaded only when someone starts checkout. */
function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("Checkout didn't load")));
    s.onerror = () => reject(new Error("Couldn't load Razorpay Checkout. Check your connection and try again."));
    document.body.appendChild(s);
  });
}

function longDate(iso: string | null) {
  return iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";
}

function rupees(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export default function PricingPage() {
  const { reload: reloadMe } = useMe();
  const toast = useToast();
  const { data: b, error, loading, reload } = useApi<Billing>("/billing");
  const [busy, setBusy] = useState<Interval | "cancel" | "trial" | null>(null);

  if (error && !b) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !b) return <LoadingBlock rows={4} />;
  if (!b) return null;

  const pro = b.plan === "pro";
  const trialling = b.trial.active;
  const monthly = b.offers.find((o) => o.interval === "monthly");
  const yearly = b.offers.find((o) => o.interval === "yearly");
  const yearlySaving = monthly && yearly ? Math.round((1 - yearly.amount / (monthly.amount * 12)) * 100) : 0;

  async function refreshAll() {
    clearApiCache();
    await Promise.all([reload(), reloadMe()]);
  }

  async function subscribe(interval: Interval) {
    setBusy(interval);
    try {
      const Razorpay = await loadCheckout();
      const sub = await api<{ subscriptionId: string; keyId: string; prefill: { name: string; email: string } }>(
        "/billing/subscribe", { method: "POST", body: { interval } });
      const rzp = new Razorpay({
        key: sub.keyId,
        subscription_id: sub.subscriptionId,
        name: "PlantPath",
        description: `PlantPath Pro, ${interval}`,
        prefill: sub.prefill,
        theme: { color: "#52765B" },
        handler: async (res: CheckoutResult) => {
          try {
            await api("/billing/verify", { method: "POST", body: res });
            toast("Welcome to PlantPath Pro. Thank you for supporting PlantPath.");
          } catch (e) { toast((e as Error).message); }
          setBusy(null);
          refreshAll();
        },
        modal: { ondismiss: () => setBusy(null) },
      });
      rzp.on("payment.failed", () => toast("The payment didn't go through. You haven't been charged."));
      rzp.open();
    } catch (e) {
      toast((e as Error).message);
      setBusy(null);
    }
  }

  async function startTrial() {
    setBusy("trial");
    try {
      await api("/billing/trial", { method: "POST" });
      toast(`Your ${b!.trial.days}-day Pro trial has started.`);
      await refreshAll();
    } catch (e) { toast((e as Error).message); }
    setBusy(null);
  }

  async function cancel() {
    setBusy("cancel");
    try {
      await api("/billing/cancel", { method: "POST" });
      toast("Cancelled. Pro stays on until the end of the period you've paid for.");
      refreshAll();
    } catch (e) { toast((e as Error).message); }
    setBusy(null);
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <div className="page-head">
        <div>
          <h1>PlantPath Pro</h1>
          <p className="muted">Everything you need to eat well stays free. Pro adds longer trends and room for your own recipes, and helps keep PlantPath running.</p>
        </div>
      </div>

      {trialling && (
        <div style={{ marginBottom: 18 }}>
          <Callout kind="info" title="Your free Pro trial is on">
            {`Pro is free until ${longDate(b.trial.until)}. Nothing is charged and nothing renews on its own.`}
          </Callout>
        </div>
      )}
      {pro && !trialling && (
        <div style={{ marginBottom: 18 }}>
          <Callout kind="info" title="You have PlantPath Pro">
            {b.complimentary ? "Pro is switched on for your account."
              : b.cancelAtPeriodEnd ? `Your subscription is cancelled. Pro stays on until ${longDate(b.proUntil)}.`
              : b.proUntil ? `Your current period runs until ${longDate(b.proUntil)}, then renews automatically.` : null}
          </Callout>
        </div>
      )}

      <div className="plans">
        <section className={`card plan-card${pro ? "" : " current"}`} aria-labelledby="free-h">
          <div className="row between"><h2 id="free-h">Free</h2>{!pro && <span className="badge green">Your plan</span>}</div>
          <p className="price-big">₹0</p>
          <p className="small muted">A full 7-day plan, logging, recipes, products and every safety note.</p>
        </section>
        <section className={`card plan-card pro${pro ? " current" : ""}`} aria-labelledby="pro-h">
          <div className="row between"><h2 id="pro-h"><Icon name="sprout" size={20} /> Pro</h2>{pro && <span className="badge green">Your plan</span>}</div>
          {monthly || yearly ? (
            <p className="price-big">
              {monthly ? <>{rupees(monthly.amount)}<span className="small muted"> / month</span></> : null}
              {monthly && yearly ? <span className="small muted"> or </span> : null}
              {yearly ? <>{rupees(yearly.amount)}<span className="small muted"> / year</span></> : null}
            </p>
          ) : <p className="price-big muted" style={{ fontSize: 20 }}>{b.checkoutEnabled ? "Prices unavailable" : "Coming soon"}</p>}
          <p className="small muted">Longer progress trends and unlimited recipes of your own. Cancel any time.</p>

          {!pro && b.checkoutEnabled && b.trial.available && b.signedIn && (
            <div>
              <button className="btn" disabled={!!busy} onClick={startTrial}>{busy === "trial" ? "Starting…" : `Try Pro free for ${b.trial.days} days`}</button>
              <p className="tiny muted">No card needed. It simply ends after {b.trial.days} days.</p>
            </div>
          )}
          {!pro && b.checkoutEnabled && b.trial.available && !b.signedIn && (
            <p className="small"><Link href="/profile" className="link">Sign in with Google</Link> to try Pro free for {b.trial.days} days. No card needed.</p>
          )}
          {(!pro || trialling) && b.checkoutEnabled && b.signedIn && (
            <div className="row" style={{ gap: 8 }}>
              {monthly && <button className="btn" disabled={!!busy} onClick={() => subscribe("monthly")}>{busy === "monthly" ? "Opening…" : "Go Pro monthly"}</button>}
              {yearly && <button className={monthly ? "btn secondary" : "btn"} disabled={!!busy} onClick={() => subscribe("yearly")}>
                {busy === "yearly" ? "Opening…" : `Go Pro yearly${yearlySaving > 0 ? ` (save ${yearlySaving}%)` : ""}`}</button>}
            </div>
          )}
          {(!pro || trialling) && b.checkoutEnabled && !b.signedIn && (
            <p className="small"><Link href="/profile" className="link">Sign in with Google</Link> first, so Pro stays with your account on every device.</p>
          )}
          {!pro && !b.checkoutEnabled && <p className="tiny muted">Payments aren&apos;t switched on yet. Free features work as usual.</p>}
          {!pro && b.checkoutEnabled && !monthly && !yearly && <p className="tiny muted">We couldn&apos;t load the Pro prices just now. Please try again in a few minutes.</p>}
          {pro && !b.complimentary && !b.cancelAtPeriodEnd && b.subscriptionStatus && (
            <button className="btn sm secondary" disabled={!!busy} onClick={cancel}>{busy === "cancel" ? "Cancelling…" : "Cancel subscription"}</button>
          )}
        </section>
      </div>

      <section className="card" style={{ marginTop: 18 }} aria-labelledby="cmp-h">
        <h2 id="cmp-h">What&apos;s included</h2>
        <table className="cmp-table">
          <thead><tr><th scope="col">Feature</th><th scope="col">Free</th><th scope="col">Pro</th></tr></thead>
          <tbody>
            {b.features.map((f) => (
              <tr key={f.key}><th scope="row">{f.label}</th><td>{f.free}</td><td>{f.pro}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="tiny muted" style={{ marginTop: 10 }}>Safety guidance, allergen warnings and your data controls are never behind Pro. Payments are handled by Razorpay; PlantPath never sees your card or UPI details.</p>
      </section>
    </div>
  );
}
