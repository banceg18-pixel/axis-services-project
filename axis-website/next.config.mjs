/** a month, in seconds */
const MONTH = 60 * 60 * 24 * 30;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    /* WebP only: AVIF is a little smaller but many times slower to encode,
       which made every first view of a photo wait on the server */
    formats: ['image/webp'],
    /* the widths photos are resized to — no 3840px variant: the largest
       photos fill the screen at most, and their sources are 1400–2000px */
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [96, 128, 256, 384],
    /* once resized, a photo is served from the cache for a month */
    minimumCacheTTL: MONTH,
  },
  async headers() {
    /* fonts, photos, icons and data never change under the same name in
       practice: let browsers and CDNs keep them, revalidating in the background */
    const cached = `public, max-age=${MONTH}, stale-while-revalidate=${MONTH}`;
    return ['/images/:path*', '/icons/:path*', '/fonts/:path*', '/data/:path*', '/favicon.ico', '/apple-touch-icon.png'].map(
      (source) => ({ source, headers: [{ key: 'Cache-Control', value: cached }] }),
    );
  },
};

export default nextConfig;
