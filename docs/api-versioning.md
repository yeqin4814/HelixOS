# API Versioning Strategy

## Overview

Helix OS uses **URL-prefix versioning** (`/api/v1/`, `/api/v2/`, …) for all new API routes. Existing unversioned routes under `/api/` remain untouched and are treated as "v0" (pre-versioning).

## Utilities (`lib/api/versioning.ts`)

| Export | Purpose |
|---|---|
| `createVersionedHandler(version, handler)` | Wraps a Next.js route handler — automatically adds `X-API-Version` header |
| `withApiVersion(version, response)` | Adds `X-API-Version` header to any `NextResponse` |
| `extractApiVersion(url)` | Parses version number from a URL path (returns `null` if unversioned) |
| `deprecationHeaders(sunset, link)` | Returns `Sunset`, `Link`, and `Deprecation` headers per RFC 8594 |
| `negotiateVersion(requested, supported)` | Picks the best version to serve from a list of supported versions |

### Types

- `ApiVersion` — positive integer (`1`, `2`, …)
- `VersionedHandler` — `{ version: ApiVersion; handler: (req) => Promise<NextResponse> }`

## Creating a new versioned route

```
app/api/v1/my-feature/route.ts
```

```ts
import { createVersionedHandler } from "@/lib/api/versioning";
import { NextRequest, NextResponse } from "next/server";

const { handler } = createVersionedHandler(1, async (req: NextRequest) => {
  return NextResponse.json({ data: "hello" });
});

export const GET = handler;
```

Every response automatically includes `X-API-Version: 1`.

## Deprecating an old route

When migrating `/api/foo` → `/api/v1/foo`, add deprecation headers to the old route:

```ts
import { deprecationHeaders } from "@/lib/api/versioning";

export async function GET() {
  const headers = deprecationHeaders(
    new Date("2026-06-01"),
    "https://docs.helixos.dev/api/v1/foo",
  );
  return NextResponse.json({ data }, { headers });
}
```

Clients will see:
```
Deprecation: true
Sunset: Mon, 01 Jun 2026 00:00:00 GMT
Link: <https://docs.helixos.dev/api/v1/foo>; rel="successor-version"
```

## Migration plan for existing routes

1. **Do not move** existing routes — they continue working at `/api/…`
2. New features go under `/api/v1/…`
3. When an existing route needs breaking changes, create a v1 copy and deprecate the original
4. After the sunset date, remove the old route and add a 301 redirect

## Version negotiation

For services that need to support multiple versions of the same endpoint:

```ts
import { negotiateVersion, extractApiVersion } from "@/lib/api/versioning";

const requested = extractApiVersion(req.url);
const version = negotiateVersion(requested, [1, 2]);
```
