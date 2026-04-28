import { z } from "zod";
import type { Persona } from "@helix/plugins";
export type AppRole = Persona;
export interface SessionUser {
    id: string;
    email: string;
    role: AppRole;
}
export interface IAuthService {
    getSession(headers: Headers): Promise<SessionUser | null>;
    isAuthenticated(request: Request): Promise<boolean>;
}
export declare const AppRoleSchema: z.ZodEnum<["admin", "operations_lead", "business_user", "cdo", "scientist", "medtech_user"]>;
//# sourceMappingURL=types.d.ts.map