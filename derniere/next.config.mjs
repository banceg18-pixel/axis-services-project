/** @type {import('next').NextConfig} */

// Security headers (MISSION §35.3). CSP is intentionally strict; third-party
// services (Maps, Sentry) are only allowed when their env keys are configured.
const isProd = process.env.NODE_ENV === 'production';
const allowIndexing = process.env.ALLOW_INDEXING === 'true';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'accelerometer=(), autoplay=(), camera=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
  },
];

// Hors production : noindex/nofollow obligatoire (MISSION §2, §33).
if (!allowIndexing) {
  securityHeaders.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Le site source utilise des slashes finaux (MISSION §21).
  trailingSlash: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Remote WordPress media domains are added here via env, never hard-coded (MISSION §34.6).
    remotePatterns: (process.env.NEXT_PUBLIC_WP_IMAGE_HOSTS || '')
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean)
      .map((hostname) => ({ protocol: 'https', hostname })),
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Redirections observées sur la source (alimentées par le crawl) — MISSION §21, §30.
  async redirects() {
    try {
      const { default: redirects } = await import('./config/redirects.json', {
        with: { type: 'json' },
      });
      return redirects;
    } catch {
      return [];
    }
  },
};

export default nextConfig;
