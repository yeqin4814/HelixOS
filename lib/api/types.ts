import { z } from "zod";

export type AppRole = "admin" | "business_user" | "operations_lead" | "medtech_user";

export interface SessionUser {
    id: string;
    email: string;
    role: AppRole;
}

export interface IAuthService {
    getSession(headers: Headers): Promise<SessionUser | null>;
    isAuthenticated(request: Request): Promise<boolean>;
}

export const AppRoleSchema = z.enum(["admin", "business_user", "operations_lead", "medtech_user"]);
