import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@langchain/langgraph'],
  experimental: {
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
        config.resolve.fallback = {
            ...config.resolve.fallback,
            async_local_storage: false,
            "node:async_local_storage": false,
            fs: false,
            path: false,
            os: false,
            crypto: false,
        };
    }
    return config;
  },
  turbopack: {}
};

export default nextConfig;
