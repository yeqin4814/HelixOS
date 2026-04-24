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
export declare const AppRoleSchema: z.ZodEnum<{
    admin: "admin";
    business_user: "business_user";
    operations_lead: "operations_lead";
    cdo: "cdo";
    scientist: "scientist";
    medtech_user: "medtech_user";
}>;
//# sourceMappingURL=types.d.ts.map