import { z } from "zod";
import type { Persona } from "@helix/plugins";

export type AppRole = Persona | "pv_admin" | "pv_reviewer" | "pv_read_only";

export interface SessionUser {
    id: string;
    email: string;
    role: AppRole;
}

export interface IAuthService {
    getSession(headers: Headers): Promise<SessionUser | null>;
    isAuthenticated(request: Request): Promise<boolean>;
}

export const AppRoleSchema = z.enum(["admin", "operations_lead", "business_user", "cdo", "scientist", "medtech_user", "pv_admin", "pv_reviewer", "pv_read_only"]);
