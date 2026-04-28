"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from "react";
const DemoRoleContext = createContext(undefined);
export function DemoRoleProvider({ children }) {
    const [demoRole, setDemoRole] = useState(null);
    const [isHydrated, setIsHydrated] = useState(false);
    useEffect(() => {
        const savedRole = (sessionStorage.getItem("helix_demo_role") || localStorage.getItem("helix_demo_role"));
        if (savedRole) {
            setDemoRole(savedRole);
        }
        setIsHydrated(true);
    }, []);
    const updateDemoRole = (role) => {
        setDemoRole(role);
        if (role) {
            sessionStorage.setItem("helix_demo_role", role);
        }
        else {
            sessionStorage.removeItem("helix_demo_role");
        }
    };
    return (_jsx(DemoRoleContext.Provider, { value: { demoRole, isHydrated, updateDemoRole }, children: children }));
}
export function useDemoRole() {
    const context = useContext(DemoRoleContext);
    if (context === undefined) {
        throw new Error("useDemoRole must be used within a DemoRoleProvider");
    }
    return context;
}
//# sourceMappingURL=demo-role-context.js.map