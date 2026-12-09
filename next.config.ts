import path from "node:path";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy. Dev needs 'unsafe-eval' for React Refresh.
// script-src keeps 'unsafe-inline': a nonce needs every page rendered per
// request, which turns off the Partial Prerendering this app relies on
// (cacheComponents). React escapes all rendered text and the app has no
// dangerouslySetInnerHTML, so injected markup can't become a script.
// next/font self-hosts Google fonts, so no external font origins are needed.
const cspRules = (framing: "none" | "any") => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  // Social media videos: our own media route, plus local previews before upload.
  "media-src 'self' blob:",
  "font-src 'self' data:",
  `connect-src 'self'${process.env.NEXT_PUBLIC_API_BASE_URL ? ` ${process.env.NEXT_PUBLIC_API_BASE_URL}` : ""}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  // Public forms (/f/…) can be embedded in an iframe on any website, and may
  // send people on to the form's own thank-you page after submitting.
  framing === "none" ? "frame-ancestors 'none'" : "frame-ancestors *",
  "base-uri 'self'",
  framing === "none" ? "form-action 'self'" : "form-action 'self' https:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");
const csp = cspRules("none");

const sharedHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // HTTPS only (production; dev runs on http://localhost).
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const securityHeaders = [{ key: "Content-Security-Policy", value: csp }, { key: "X-Frame-Options", value: "DENY" }, ...sharedHeaders];
const publicFormHeaders = [{ key: "Content-Security-Policy", value: cspRules("any") }, ...sharedHeaders];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    agentFeedback: true,
    // Social media posts upload an image or video (up to 25 MB) through a server action.
    serverActions: { bodySizeLimit: "26mb" },
  },
  cacheComponents: true,
  partialPrefetching: true,
  sassOptions: {
    // Lets CSS Modules write `@use "abstracts" as *;` without relative paths.
    loadPaths: [path.join(process.cwd(), "src/styles")],
  },
  // Renamed pages: keep old links and bookmarks working.
  async redirects() {
    return [
      { source: "/admin/payments", destination: "/admin/transactions", permanent: true },
      { source: "/admin/social-posts", destination: "/admin/graphics-approval", permanent: true },
      { source: "/client/social-posts", destination: "/client/graphics-approval", permanent: true },
      { source: "/admin/clients/:clientId/social-posts", destination: "/admin/clients/:clientId/graphics-approval", permanent: true },
      { source: "/admin/clients/:clientId/portal/social-posts", destination: "/admin/clients/:clientId/portal/graphics-approval", permanent: true },
    ];
  },
  async headers() {
    return [
      // Everything except the public forms under /f/.
      { source: "/((?!f/).*)", headers: securityHeaders },
      { source: "/f/:path*", headers: publicFormHeaders },
    ];
  },
};

export default nextConfig;
