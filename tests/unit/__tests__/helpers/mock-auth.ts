import { vi } from "vitest";
import type { SessionUser, AppRole } from "@/lib/api/types";

/**
 * Creates a mock SessionUser with sensible defaults.
 */
export function createMockUser(overrides?: Partial<SessionUser>): SessionUser {
  return {
    id: "test-user-1",
    email: "test@example.com",
    role: "admin",
    ...overrides,
  };
}

/**
 * Creates a mock user with a specific role.
 */
export function createMockUserWithRole(role: AppRole): SessionUser {
  return createMockUser({ role });
}

/**
 * Returns a Request that carries a valid session cookie,
 * suitable for passing through requireAuthenticated middleware.
 */
export function mockAuthenticatedRequest(
  url = "http://localhost:3000/api/test",
  init?: RequestInit,
): Request {
  return new Request(url, {
    ...init,
    headers: {
      cookie: "session=valid-test-session-token",
      ...init?.headers,
    },
  });
}

/**
 * Returns a bare Request with no auth credentials.
 */
export function mockUnauthenticatedRequest(
  url = "http://localhost:3000/api/test",
  init?: RequestInit,
): Request {
  return new Request(url, init);
}
