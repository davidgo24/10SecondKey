import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // smaller prod bundle, works well with Railway
  async redirects() {
    return [{ source: "/mechanic", destination: "/technician", permanent: true }];
  },
};

export default nextConfig;
