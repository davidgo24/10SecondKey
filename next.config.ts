import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/mechanic", destination: "/technician", permanent: true }];
  },
};

export default nextConfig;
