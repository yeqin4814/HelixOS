"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

interface SidebarContextType {
    isCollapsed: boolean
    setIsCollapsed: (value: boolean) => void
    toggleSidebar: () => void
    isMobile: boolean
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobile, setIsMobile] = useState(false)

    useEffect(() => {
        const checkDevice = () => {
            const width = window.innerWidth
            const mobile = width < 768
            const tablet = width >= 768 && width < 1280

            setIsMobile(mobile)

            // Auto-collapse on smaller screens (Mobile & Tablet)
            // Use a small delay to ensure hydration is complete if needed, 
            // but here we just want to enforce the state.
            if (mobile || tablet) {
                setIsCollapsed(true)
            } else if (width >= 1280) {
                setIsCollapsed(false)
            }
        }

        // Run immediately on mount
        checkDevice()

        window.addEventListener("resize", checkDevice)
        return () => window.removeEventListener("resize", checkDevice)
    }, [])

    const toggleSidebar = () => setIsCollapsed(prev => !prev)

    return (
        <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed, toggleSidebar, isMobile }}>
            {children}
        </SidebarContext.Provider>
    )
}

export function useSidebar() {
    const context = useContext(SidebarContext)
    if (context === undefined) {
        throw new Error("useSidebar must be used within a SidebarProvider")
    }
    return context
}
