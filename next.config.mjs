import { withPayload } from '@payloadcms/next/withPayload'

// Same hard upload ceiling as src/payload.config.ts (env UPLOAD_HARD_LIMIT_MB, default 500).
const UPLOAD_HARD_LIMIT_MB = Number(process.env.UPLOAD_HARD_LIMIT_MB) > 0 ? Number(process.env.UPLOAD_HARD_LIMIT_MB) : 500

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  reactStrictMode: true,
  // Lint is run separately (npm run lint); never let lint findings block a server build/deploy.
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    // Only used if a middleware.ts is ever added: Next then buffers request bodies for it and
    // silently truncates them at 10 MB by default, which would corrupt large uploads to /api/media.
    // (Admin uploads go through the REST API, not server actions, so serverActions.bodySizeLimit
    // does not apply and is left at its default.)
    middlewareClientMaxBodySize: `${UPLOAD_HARD_LIMIT_MB + 1}mb`,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
}

export default withPayload(nextConfig)

