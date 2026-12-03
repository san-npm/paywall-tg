import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: __dirname,
  },
  // SSR needed for API routes (bot webhook, payments)
  reactStrictMode: true,
  serverExternalPackages: ['pdfkit'],
  poweredByHeader: false,
  async rewrites() {
    // Expose RFC 9727 / agent-discovery paths. Next.js can't host folders
    // whose name starts with a dot, so forward them to app-router handlers.
    return [
      { source: '/.well-known/api-catalog', destination: '/api/well-known/api-catalog' },
      { source: '/.well-known/openapi.yaml', destination: '/api/well-known/openapi' },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.gategram.app' }],
        destination: 'https://gategram.app/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://telegram.org https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://api.telegram.org https://t.me https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
      "frame-src 'self'",
      "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      'upgrade-insecure-requests',
    ].join('; ');

    return [
      ...['/dashboard', '/create', '/purchases', '/buy/:path*', '/edit/:path*'].map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive, nosnippet' }],
      })),
      {
        // Agent-discovery links on marketing pages (was proxy.js; headers() avoids a function call per page).
        source: '/((?!api|_next|_vercel|buy|create|edit|dashboard|purchases|.*\\..*).*)',
        headers: [{ key: 'Link', value: '</llms.txt>; rel="describedby"; type="text/plain", </llms-full.txt>; rel="alternate"; type="text/plain", </.well-known/api-catalog>; rel="http://www.iana.org/assignments/relation/api-catalog"; type="application/linkset+json", </sitemap.xml>; rel="sitemap"; type="application/xml"' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=(), idle-detection=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
