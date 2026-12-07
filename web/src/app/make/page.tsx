"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Callout, ErrorState, LoadingBlock, ReviewNote } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { StapleCard } from "@/lib/types";

type Res = { staples: StapleCard[]; groups: string[]; checkedAt: string };

export default function MakePage() {
  const { data, error, loading, reload } = useApi<Res>("/staples");
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={3} />;
  if (!data) return null;
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Make it yourself</h1>
          <p className="muted">Can&apos;t find soya curd, tofu or plant milk where you live? These staples are simple to make at home with ingredients you can buy almost anywhere.</p>
        </div>
        <div className="seg" role="group" aria-label="Buy or make">
          <Link href="/products" className="segl">Buy ready-made</Link>
          <button aria-pressed="true">Make it yourself</button>
        </div>
      </div>
      <div style={{ marginBottom: 18 }}>
        <Callout kind="safety" title="Homemade means your kitchen is the quality check">
          Use clean jars, boil soy milk properly, and follow the storage times. Each guide says when to throw a batch away. Allergens are marked on every guide.
        </Callout>
      </div>
      {data.groups.map((g) => (
        <section key={g} className="stack-sm" style={{ marginBottom: 24 }} aria-label={g}>
          <h2>{g}</h2>
          <div className="guide-grid">
            {data.staples.filter((s) => s.group === g).map((s) => (
              <Link key={s.id} href={`/make/${s.id}`} className="card gcard">
                <div className="gart" style={{ background: s.hue }}><Icon name="pot" size={34} stroke="var(--leaf-dark)" /></div>
                <h3>{s.title}</h3>
                <p className="small muted" style={{ margin: 0 }}>{s.tagline}</p>
                <div className="row" style={{ gap: 6 }}>
                  <span className="badge outline">{s.activeMin} min hands-on</span>
                  <span className="badge outline">{s.waitNote}</span>
                  <span className="badge">{s.difficulty}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <ReviewNote />
    </div>
  );
}
