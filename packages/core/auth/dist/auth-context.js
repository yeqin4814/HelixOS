"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext } from "react";
import { authClient } from "@/lib/auth-client";
const AuthContext = createContext(undefined);
import { DemoRoleProvider, useDemoRole } from "../../../../components/auth/demo-role-context";
import { SessionLockProvider, useSessionLock } from "../../../../components/auth/session-lock-context";
/**
 * Pure function to resolve the current user role based on session and demo overrides (OCP)
 */
export function resolveUserRole(session, demoRole, isError = false) {
    var _a;
    if (demoRole)
        return demoRole;
    const userRole = (((_a = session === null || session === void 0 ? void 0 : session.user) === null || _a === void 0 ? void 0 : _a.role) || "").toLowerCase();
    if (userRole === "admin" || userRole === "management_user")
        return "admin";
    if (userRole === "operations_lead" || userRole === "ops")
        return "operations_lead";
    if (userRole === "business_user" || userRole === "user")
        return "business_user";
    if (userRole === "cdo" || userRole === "chief_data_officer")
        return "cdo";
    if (userRole === "scientist" || userRole === "scientific")
        return "scientist";
    if (userRole === "medtech" || userRole === "medtech_user")
        return "medtech_user";
    if (userRole === "president" || userRole === "ceo" || userRole === "exec")
        return "president";
    // Fallback logic for demo/errors
    // Default to 'admin' (Management) as requested.
    return "admin";
}
function AuthFacade({ children }) {
    const { data: session, isPending, error } = authClient.useSession();
    const { demoRole, isHydrated, updateDemoRole } = useDemoRole();
    const { isLocked, unlock } = useSessionLock();
    const isError = !!error;
    const effectiveUser = (session === null || session === void 0 ? void 0 : session.user) || (isError ? { role: "admin", email: "demo@helix.os" } : null);
    const currentRole = resolveUserRole(session, demoRole, isError);
    const isAdmin = currentRole === "admin";
    const isOperationsLead = currentRole === "operations_lead";
    const isCDO = currentRole === "cdo";
    const isBusinessUser = currentRole === "business_user";
    const isScientist = currentRole === "scientist";
    const isMedTechUser = currentRole === "medtech_user";
    const isPresident = currentRole === "president";
    const setRole = async (targetRole) => {
        updateDemoRole(targetRole);
        try {
            let email = "user@helix.os";
            if (targetRole === "admin")
                email = "admin@helix.os";
            else if (targetRole === "operations_lead")
                email = "ops@helix.os";
            else if (targetRole === "cdo")
                email = "cdo@helix.os";
            else if (targetRole === "scientist")
                email = "scientist@helix.os";
            else if (targetRole === "medtech_user")
                email = "medtech@helix.os";
            else if (targetRole === "president")
                email = "president@helix.os";
            await authClient.signIn.email({
                email,
                password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "",
            });
        }
        catch (err) {
            console.warn("Server-side role switch failed (Expected on Vercel), using local override:", err);
        }
    };
    const logout = async () => {
        updateDemoRole(null);
        sessionStorage.removeItem("helix_session_unlocked");
        window.location.reload();
        await authClient.signOut();
    };
    return (_jsx(AuthContext.Provider, { value: {
            role: currentRole,
            isAdmin,
            isBusinessUser,
            isOperationsLead,
            isCDO,
            isScientist,
            isMedTechUser,
            isPresident,
            setRole,
            isLoading: (!isHydrated) || (isPending && !isError && !demoRole),
            user: effectiveUser,
            logout
        }, children: children }));
}
export function AuthProvider({ children }) {
    return (_jsx(DemoRoleProvider, { children: _jsx(SessionLockProvider, { children: _jsx(AuthFacade, { children: children }) }) }));
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
//# sourceMappingURL=auth-context.js.map