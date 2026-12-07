import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // The browser always calls same-origin /api/*. On Vercel, the top-level vercel.json routes
  // /api/* to the FastAPI service before it reaches Next.js. Locally, Next.js proxies it to
  // the API on port 8000 so session cookies stay first-party and no CORS setup is needed.
  async rewrites() {
    if (process.env.VERCEL) return [];
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
