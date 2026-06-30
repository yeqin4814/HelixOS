import { NextResponse } from "next/server";
import { z } from "zod";
import { authService as defaultAuthService } from "../../api/src/auth-service";
import { jsonBadRequest, jsonForbidden, jsonUnauthorized } from "../../api/src/response-helpers";
import { AppRole, IAuthService, SessionUser } from "../../api/src/types";

// Bypass auth for demo environments
const DEV_BYPASS = process.env.NODE_ENV !== "production";
const DEMO_UNLOCK_COOKIE = "helix_session_unlocked=true";

function isPasswordUnlockedDemoRequest(request: Request): boolean {
    const cookie = request.headers.get("cookie") || "";
    return cookie.includes(DEMO_UNLOCK_COOKIE);
}

export async function getSessionUser(
    request: Request,
    service: IAuthService = defaultAuthService
): Promise<SessionUser | null> {
    return service.getSession(request.headers);
}

export async function requireAuthenticated(
    request: Request,
): Promise<{ user: SessionUser } | { response: NextResponse }> {
    // 1. Check for demo bypass FIRST to avoid potential crashes in getSessionUser 
    // if auth secrets are missing in production demo environments.
    if (DEV_BYPASS || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
        return {
            user: { id: "demo-user", email: "demo@helix.os", role: "pv_admin" },
        };
    }

    if (isPasswordUnlockedDemoRequest(request)) {
        return {
            user: { id: "demo-user", email: "demo@helix.os", role: "pv_admin" },
        };
    }

    const user = await getSessionUser(request);
    if (user) return { user };

    return {
        response: jsonUnauthorized("Authentication required", {
            code: "UNAUTHORIZED",
            retryable: false,
        }),
    };
}

export async function requireRole(
    request: Request,
    roles: AppRole[],
): Promise<{ user: SessionUser } | { response: NextResponse }> {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult;

    const role = authResult.user.role;
    if (role && roles.includes(role)) return authResult;

    return {
        response: jsonForbidden("Forbidden", {
            code: "FORBIDDEN",
            retryable: false,
        }),
    };
}

export function validateJson<T>(
    schema: z.ZodType<T>,
    payload: unknown,
): { data: T } | { response: NextResponse } {
    const parsed = schema.safeParse(payload);
    if (parsed.success) return { data: parsed.data };

    return {
        response: jsonBadRequest("Invalid request payload", {
            code: "INVALID_REQUEST_PAYLOAD",
            retryable: false,
                details: parsed.error.flatten(),
        }),
    };
}
