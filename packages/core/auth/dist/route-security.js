import { NextResponse } from "next/server";
import { authService as defaultAuthService } from "../../api/src/auth-service";
// Bypass auth for demo environments
const DEV_BYPASS = process.env.NODE_ENV !== "production";
export async function getSessionUser(request, service = defaultAuthService) {
    return service.getSession(request.headers);
}
export async function requireAuthenticated(request) {
    // 1. Check for demo bypass FIRST to avoid potential crashes in getSessionUser 
    // if auth secrets are missing in production demo environments.
    if (DEV_BYPASS || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
        return {
            user: { id: "demo-user", email: "demo@helix.os", role: "admin" },
        };
    }
    const user = await getSessionUser(request);
    if (user)
        return { user };
    return {
        response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
}
export async function requireRole(request, roles) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult)
        return authResult;
    const role = authResult.user.role;
    if (role && roles.includes(role))
        return authResult;
    return {
        response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
}
export function validateJson(schema, payload) {
    const parsed = schema.safeParse(payload);
    if (parsed.success)
        return { data: parsed.data };
    return {
        response: NextResponse.json({ error: "Invalid request payload", details: parsed.error.flatten() }, { status: 400 }),
    };
}
//# sourceMappingURL=route-security.js.map