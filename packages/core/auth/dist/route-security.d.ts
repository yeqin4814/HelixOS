import { NextResponse } from "next/server";
import { z } from "zod";
import { AppRole, IAuthService, SessionUser } from "../../api/src/types";
export declare function getSessionUser(request: Request, service?: IAuthService): Promise<SessionUser | null>;
export declare function requireAuthenticated(request: Request): Promise<{
    user: SessionUser;
} | {
    response: NextResponse;
}>;
export declare function requireRole(request: Request, roles: AppRole[]): Promise<{
    user: SessionUser;
} | {
    response: NextResponse;
}>;
export declare function validateJson<T>(schema: z.ZodType<T>, payload: unknown): {
    data: T;
} | {
    response: NextResponse;
};
//# sourceMappingURL=route-security.d.ts.map