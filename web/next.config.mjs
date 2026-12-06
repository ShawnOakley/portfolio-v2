import createMDX from "@next/mdx";

// In production Vercel routes /api/* to the FastAPI service (see vercel.json).
// For `pnpm dev` without `vercel dev`, set API_ORIGIN=http://localhost:8000
// to proxy /api/* to a locally running uvicorn.
const apiOrigin = process.env.API_ORIGIN;

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // A brief PDF may be up to 20 MB. The checker rejects anything larger.
      bodySizeLimit: "21mb",
    },
  },
  // Cache Components is off on purpose: every page here is static, and with
  // it on an unknown /notes/[slug] streams a shell with status 200 instead of
  // returning a 404. Revisit if a page ever needs per-request data.
  pageExtensions: ["ts", "tsx", "mdx"],
  // On Vercel this app deploys as a service (vercel.json "services"), and in
  // that setup /_next/image answers 404, so every next/image rendered blank.
  // The files in public/ are already web-sized WebP, so serve them as they are.
  images: {
    unoptimized: true,
  },
  // The card reads these files with readFile. Tracing has to be told, or the
  // production function ships without the fonts.
  outputFileTracingIncludes: {
    "/opengraph-image": [
      "./node_modules/@fontsource/literata/files/literata-latin-600-normal.woff",
      "./node_modules/@fontsource/public-sans/files/public-sans-latin-400-normal.woff",
    ],
    "/twitter-image": [
      "./node_modules/@fontsource/literata/files/literata-latin-600-normal.woff",
      "./node_modules/@fontsource/public-sans/files/public-sans-latin-400-normal.woff",
    ],
  },
  async redirects() {
    return [
      { source: "/", destination: "/about", permanent: false },
      // Graphics was renamed Technical Art on 2026-12-01. Old links, including
      // those in the printed résumé, keep working. :path* also matches /graphics.
      {
        source: "/graphics/:path*",
        destination: "/technical-art/:path*",
        permanent: true,
      },
      // The character case study pages were renamed on 2026-12-01 to drop the
      // character's name. Links shared before then keep working.
      {
        source: "/technical-art/courts-the-storm",
        destination: "/technical-art/character-from-description",
        permanent: true,
      },
      {
        source: "/technical-art/courts-lora",
        destination: "/technical-art/character-lora",
        permanent: true,
      },
      {
        source: "/technical-art/courts/:path*",
        destination: "/technical-art/character/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return apiOrigin
      ? [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }]
      : [];
  },
};

export default createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
  },
})(nextConfig);
