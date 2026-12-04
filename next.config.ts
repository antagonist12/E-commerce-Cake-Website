import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  logging: {
    fetches: {
      // During `npm run dev`, every server-side fetch (e.g. GET /all-products) is printed in the
      // terminal with its full URL, status and time, so you can see when the API is really called.
      // Has no effect on production builds.
      fullUrl: true,
      // After a code edit, Next may reuse the previous fetch results instead of calling the API
      // again (HMR cache). This prints those too, marked as coming from the cache, so it is clear
      // they were not new API requests.
      hmrRefreshes: true,
    },
  },
  images: {
    // Product photos from the API are on Shopify's CDN. next/image only loads remote images from
    // hosts listed here. No `search` key, so the "?v=..." Shopify adds to each URL is allowed.
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
