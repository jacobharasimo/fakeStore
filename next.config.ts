import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "fakestoreapi.com", pathname: "/img/**" }],
  },
};

export default nextConfig;
