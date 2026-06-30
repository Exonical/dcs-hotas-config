/**
 * Next.js configuration for a fully static, client-side app deployed to GitHub Pages.
 *
 * - `output: 'export'` produces a static `out/` directory (no Node server required).
 * - `basePath`/`assetPrefix` are derived from an env var so the same build works at
 *   the repo root locally and under `/<repo>` on GitHub Pages.
 * - `images.unoptimized` is required because the Next image optimizer needs a server.
 */
const repoBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  reactStrictMode: true,
  trailingSlash: true,
  basePath: repoBasePath,
  assetPrefix: repoBasePath || undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
