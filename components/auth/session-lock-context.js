"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from "react";
import { LandingPage } from "@/components/features/landing/landing-page";
const SessionLockContext = createContext(undefined);
export function SessionLockProvider({ children }) {
    const [isLocked, setIsLocked] = useState(true);
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        const isUnlocked = sessionStorage.getItem("helix_session_unlocked") === "true" ||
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
    if (!mounted)
        return null;
    return (_jsx(SessionLockContext.Provider, { value: { isLocked, unlock }, children: isLocked && !isExcluded ? (_jsx(LandingPage, { onUnlock: unlock })) : (children) }));
}
export function useSessionLock() {
    const context = useContext(SessionLockContext);
    if (context === undefined) {
        throw new Error("useSessionLock must be used within a SessionLockProvider");
    }
    return context;
}
//# sourceMappingURL=session-lock-context.js.map