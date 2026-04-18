import { NextRequest } from "next/server";

interface MockNextRequestOptions {
  method?: string;
  url?: string;
  body?: unknown;
  headers?: Record<string, string>;
  searchParams?: Record<string, string>;
}

/**
 * Creates a NextRequest suitable for testing API route handlers.
 */
export function createMockNextRequest(
  options: MockNextRequestOptions = {},
): NextRequest {
  const {
    method = "GET",
    url = "http://localhost:3000/api/test",
    body,
    headers = {},
    searchParams,
  } = options;

  const fullUrl = new URL(url);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      fullUrl.searchParams.set(key, value);
    }
  }

  const init: RequestInit = {
    method,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
  };

  if (body && method !== "GET" && method !== "HEAD") {
    init.body = JSON.stringify(body);
  }

  return new NextRequest(fullUrl, init);
}

/**
 * Shorthand for creating a JSON POST request.
 */
export function createMockPostRequest(
  body: unknown,
  url = "http://localhost:3000/api/test",
): NextRequest {
  return createMockNextRequest({ method: "POST", url, body });
}
