import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [
      {
        source: '/admin/:path*',
        destination: '/admin-ui/:path*',
      },
      {
        source: '/admin',
        destination: '/admin-ui',
      },
    ];
  },
};

export default nextConfig;
