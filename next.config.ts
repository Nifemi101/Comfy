import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // DNS64 resolvers return NAT64 addresses (64:ff9b::/96) for Supabase, which the
    // image optimizer's SSRF guard rejects as non-public. Dev-only so prod keeps the guard.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pelxtxfqbymnyurlmbon.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;