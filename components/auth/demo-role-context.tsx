"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import type { UserRole } from "@/components/auth-context"

interface DemoRoleContextType {
    demoRole: UserRole | null
    isHydrated: boolean
    updateDemoRole: (role: UserRole | null) => void
}

const DemoRoleContext = createContext<DemoRoleContextType | undefined>(undefined)

export function DemoRoleProvider({ children }: { children: ReactNode }) {
    const [demoRole, setDemoRole] = useState<UserRole | null>(null)
    const [isHydrated, setIsHydrated] = useState(false)

    useEffect(() => {
        const savedRole = (sessionStorage.getItem("helix_demo_role") || localStorage.getItem("helix_demo_role")) as UserRole | null
        if (savedRole) {
            setDemoRole(savedRole)
        }
        setIsHydrated(true)
    }, [])

    const updateDemoRole = (role: UserRole | null) => {
        setDemoRole(role)
        if (role) {
            sessionStorage.setItem("helix_demo_role", role)
        } else {
            sessionStorage.removeItem("helix_demo_role")
        }
    }

    return (
        <DemoRoleContext.Provider value={{ demoRole, isHydrated, updateDemoRole }}>
            {children}
        </DemoRoleContext.Provider>
    )
}

export function useDemoRole() {
    const context = useContext(DemoRoleContext)
    if (context === undefined) {
        throw new Error("useDemoRole must be used within a DemoRoleProvider")
    }
    return context
}
