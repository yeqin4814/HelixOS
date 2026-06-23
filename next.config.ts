import type { NextConfig } from "next";
import { getSecurityHeaders } from './lib/security/headers';

const nextConfig: NextConfig = {
  output: 'standalone',
  headers: async () => getSecurityHeaders(),
  // Partnership Hub was renamed/relocated to the Data Strategy workspace.
  // Permanent (308) redirect preserves old links/bookmarks.
  redirects: async () => [
    {
      source: '/management/partnerships',
      destination: '/data-strategy',
      permanent: true,
    },
    {
      source: '/data-council',
      destination: '/data-strategy',
      permanent: true,
    },
  ],
  serverExternalPackages: ['@langchain/langgraph'],
  // Agent-harness dirs (.agents/, .claude/, .planning/) are dev-only tooling and
  // are .dockerignored. Next's output-file tracer otherwise records phantom
  // paths into them; the standalone copy step then ENOENT-aborts mid-loop and
  // drops a route's real server chunk → runtime ChunkLoadError 500
  // (e.g. /api/command-center/pulse). Excluding them from tracing keeps the
  // standalone copy loop clean. See docs/DEPLOYMENT_PROTOCOL.md.
  outputFileTracingExcludes: {
    '*': ['**/.agents/**', '**/.claude/**', '**/.planning/**'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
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
    root: process.cwd(),
  }
};

export default nextConfig;
