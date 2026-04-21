import React from "react";
import { authClient } from "@/lib/auth-client";
export type UserRole = "admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user" | "president";
interface AuthContextType {
    role: UserRole;
    isAdmin: boolean;
    isBusinessUser: boolean;
    isOperationsLead: boolean;
    isCDO: boolean;
    isScientist: boolean;
    isMedTechUser: boolean;
    isPresident: boolean;
    setRole: (role: UserRole) => Promise<void>;
    isLoading: boolean;
    user: typeof authClient.$Infer.Session.user | null;
    logout: () => Promise<void>;
}
/**
 * Pure function to resolve the current user role based on session and demo overrides (OCP)
 */
export declare function resolveUserRole(session: typeof authClient.$Infer.Session | null | undefined, demoRole: UserRole | null, isError?: boolean): UserRole;
export declare function AuthProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function useAuth(): AuthContextType;
export {};
//# sourceMappingURL=auth-context.d.ts.map