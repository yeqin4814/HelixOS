import type { NextConfig } from "next";
import { getSecurityHeaders } from './lib/security/headers';

const nextConfig: NextConfig = {
  output: 'standalone',
  headers: async () => getSecurityHeaders(),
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
  turbopack: {
    root: './'
  }

};

export default nextConfig;
