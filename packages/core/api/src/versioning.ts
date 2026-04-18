import { NextRequest, NextResponse } from "next/server";

// ── Types ──────────────────────────────────────────────────────────────

/** Positive integer representing an API version (1, 2, 3, …) */
export type ApiVersion = number;

/** A Next.js route handler paired with its version */
export interface VersionedHandler {
  version: ApiVersion;
  handler: (req: NextRequest) => Promise<NextResponse>;
}

// ── Utilities ──────────────────────────────────────────────────────────

const VERSION_RE = /\/api\/v(\d+)\//;

/**
 * Extract the API version from a URL path.
 * Returns `null` for unversioned routes (e.g. `/api/foo`).
 */
export function extractApiVersion(url: string): ApiVersion | null {
  // Strip origin if full URL
  let path = url;
  try {
    path = new URL(url).pathname;
  } catch {
    // already a path
  }
  const match = VERSION_RE.exec(path);
  return match ? Number(match[1]) : null;
}

/**
 * Add `X-API-Version` header to an existing NextResponse.
 * Returns the same response object (mutated).
 */
export function withApiVersion(
  version: ApiVersion,
  response: NextResponse,
): NextResponse {
  response.headers.set("X-API-Version", String(version));
  return response;
}

/**
 * Build standard deprecation headers per RFC 8594 / draft-ietf-httpapi-deprecation.
 */
export function deprecationHeaders(
  sunset: Date,
  link: string,
): Record<string, string> {
  return {
    Deprecation: "true",
    Sunset: sunset.toUTCString(),
    Link: `<${link}>; rel="successor-version"`,
  };
}

/**
 * Wrap a Next.js route handler so it automatically gets version metadata
 * and the `X-API-Version` response header.
 */
export function createVersionedHandler(
  version: ApiVersion,
  handler: (req: NextRequest) => Promise<NextResponse>,
): VersionedHandler {
  return {
    version,
    handler: async (req: NextRequest) => {
      const res = await handler(req);
      return withApiVersion(version, res);
    },
  };
}

/**
 * Pick the best version to serve.
 * - If `requested` is in `supported`, return it.
 * - Otherwise return the highest supported version.
 * - Throws if `supported` is empty.
 */
export function negotiateVersion(
  requested: ApiVersion | null,
  supported: ApiVersion[],
): ApiVersion {
  if (supported.length === 0) {
    throw new Error("No supported API versions configured");
  }
  const sorted = [...supported].sort((a, b) => a - b);
  if (requested !== null && sorted.includes(requested)) {
    return requested;
  }
  return sorted[sorted.length - 1];
}
