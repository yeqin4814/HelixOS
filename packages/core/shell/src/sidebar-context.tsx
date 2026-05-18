"use client"

import React, { createContext, useContext, useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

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
    const pathname = usePathname()
    const isFirstMount = useRef(true)

    useEffect(() => {
        const checkDevice = () => {
            const width = window.innerWidth
            const mobile = width < 768
            const tablet = width >= 768 && width < 1280

            setIsMobile(mobile)

            // Auto-collapse on smaller screens (always enforced)
            if (mobile || tablet) {
                setIsCollapsed(true)
            } else if (width >= 1280 && isFirstMount.current) {
                // Ghost Sidebar: Default to collapsed on desktop
                setIsCollapsed(true)
            }
        }

        checkDevice()

        window.addEventListener("resize", checkDevice)
        return () => window.removeEventListener("resize", checkDevice)
    }, [])

    // Auto-collapse behavior on navigation
    useEffect(() => {
        if (isFirstMount.current) {
            isFirstMount.current = false
            return
        }

        // When user navigates to another page, auto-collapse if it's currently open
        if (!isCollapsed) {
            const frame = window.requestAnimationFrame(() => {
                setIsCollapsed(true)
            })

            return () => window.cancelAnimationFrame(frame)
        }
    }, [isCollapsed, pathname])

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
