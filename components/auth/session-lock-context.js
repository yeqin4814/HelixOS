"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from "react";
import { LandingPage } from "@/components/features/landing/landing-page";
const SessionLockContext = createContext(undefined);
export function shouldBypassSessionLock(pathname, env = process.env.NODE_ENV) {
    const isExcluded = pathname === '/access_request';
    const isDirectWorkspaceRoute = Boolean(pathname && pathname !== '/' && pathname !== '/landing' && !isExcluded);
    return env === 'development' && isDirectWorkspaceRoute;
}
export function SessionLockProvider({ children }) {
    const [isLocked, setIsLocked] = useState(process.env.NEXT_PUBLIC_DEMO_MODE !== "true");
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        const isUnlocked = process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
            sessionStorage.getItem("helix_session_unlocked") === "true" ||
            localStorage.getItem("helix_session_unlocked") === "true";
        if (isUnlocked) {
            setIsLocked(false);
        }
    }, []);
    const unlock = () => {
        setIsLocked(false);
        sessionStorage.setItem("helix_session_unlocked", "true");
    };
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const isExcluded = pathname === '/access_request';
    const shouldBypassLock = shouldBypassSessionLock(pathname);
    if (!mounted)
        return null;
    return (_jsx(SessionLockContext.Provider, { value: { isLocked, unlock }, children: isLocked && !isExcluded && !shouldBypassLock ? (_jsx(LandingPage, { onUnlock: unlock })) : (children) }));
}
export function useSessionLock() {
    const context = useContext(SessionLockContext);
    if (context === undefined) {
        throw new Error("useSessionLock must be used within a SessionLockProvider");
    }
    return context;
}
//# sourceMappingURL=session-lock-context.js.map