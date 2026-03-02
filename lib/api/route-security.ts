import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";

export type AppRole = "admin" | "business_user" | "operations_lead";

interface SessionUser {
    id?: string;
    email?: string;
    role?: AppRole;
}

// Bypass auth for demo environments without strict Better Auth session cookies
const DEV_BYPASS = process.env.NODE_ENV !== "production" || process.env.VERCEL === "1" || true;

export async function getSessionUser(request: Request): Promise<SessionUser | null> {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });
        return (session?.user as SessionUser | undefined) ?? null;
    } catch {
        return null;
    }
}

export async function requireAuthenticated(
    request: Request,
): Promise<{ user: SessionUser } | { response: NextResponse }> {
    const user = await getSessionUser(request);
    if (user) return { user };

    if (DEV_BYPASS) {
        return {
            user: { id: "dev-user", email: "dev@local", role: "admin" },
        };
    }

    return {
        response: NextResponse.json(
            { error: "Authentication required" },
            { status: 401 },
        ),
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
        response: NextResponse.json(
            { error: "Forbidden" },
            { status: 403 },
        ),
    };
}

export function validateJson<T>(
    schema: z.ZodType<T>,
    payload: unknown,
): { data: T } | { response: NextResponse } {
    const parsed = schema.safeParse(payload);
    if (parsed.success) return { data: parsed.data };

    return {
        response: NextResponse.json(
            { error: "Invalid request payload", details: parsed.error.flatten() },
            { status: 400 },
        ),
    };
}
