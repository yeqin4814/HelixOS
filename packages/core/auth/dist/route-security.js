import { NextResponse } from "next/server";
import { authService as defaultAuthService } from "../../api/src/auth-service";
// Bypass auth for demo environments
const DEV_BYPASS = process.env.NODE_ENV !== "production";
export async function getSessionUser(request, service = defaultAuthService) {
    return service.getSession(request.headers);
}
export async function requireAuthenticated(request) {
    const user = await getSessionUser(request);
    if (user)
        return { user };
    if (DEV_BYPASS) {
        return {
            user: { id: "dev-user", email: "dev@local", role: "admin" },
        };
    }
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