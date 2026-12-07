import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ maxWidth: 420, margin: "20vh auto", padding: 24, textAlign: "center" }}>
      <h1 style={{ marginBottom: 8 }}>We couldn’t find that page</h1>
      <p className="muted">The link may be out of date. Let’s get you back on track.</p>
      <p><Link className="btn" href="/">Back to Home</Link></p>
    </main>
  );
}
