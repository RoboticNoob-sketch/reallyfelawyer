/** @type {import('next').NextConfig} */
const redirectMap = require('./content/redirects.json');

const nextConfig = {
  // Old staging URLs -> new structure (Redirects tab of the content workbook).
  async redirects() {
    return [
      ...redirectMap.map((r) => ({ source: r.source, destination: r.destination, permanent: r.permanent })),
      // The 15 state/city landing pages are not rebuilt (Practice Areas and Locations is one page).
      { source: '/areas-we-serve/:path*', destination: '/practice-areas', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'reallyfelawyer.online',
        pathname: '/wp-content/uploads/**',
      },
    ],
  },
  async headers() {
    return [
      {
        // Applies to every route. Deliberately NOT including Content-Security-Policy here yet:
        // the site loads third-party assets (TikTok oEmbed thumbnails, YouTube thumbnail CDN,
        // a Google Maps link, and a WebGL globe via react-globe.gl/three.js) whose exact
        // script/connect/img-src requirements need a dedicated QA pass with the site running
        // in a real browser (checking console for CSP violations) before shipping — getting
        // it wrong silently breaks the globe or thumbnails rather than failing loudly. These
        // four headers are zero-risk (no functional dependency in the codebase) and safe to
        // ship immediately.
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
