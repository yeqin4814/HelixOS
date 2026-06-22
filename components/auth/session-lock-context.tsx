"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import { LockScreen } from "@/components/auth/lock-screen"
import { LandingPage } from "@/components/features/landing/landing-page"

interface SessionLockContextType {
    isLocked: boolean
    unlock: () => void
}

const SessionLockContext = createContext<SessionLockContextType | undefined>(undefined)

export function shouldBypassSessionLock(pathname: string, env = process.env.NODE_ENV) {
    const isExcluded = pathname === '/access_request'
    const isDirectWorkspaceRoute = Boolean(pathname && pathname !== '/' && pathname !== '/landing' && !isExcluded)
    return env === 'development' && isDirectWorkspaceRoute
}

export function SessionLockProvider({ children }: { children: ReactNode }) {
    const [isLocked, setIsLocked] = useState(process.env.NEXT_PUBLIC_DEMO_MODE !== "true")
    const [mounted, setMounted] = useState(false)

    const persistUnlockedState = () => {
        sessionStorage.setItem("helix_session_unlocked", "true")
        localStorage.setItem("helix_session_unlocked", "true")
        document.cookie = "helix_session_unlocked=true; Path=/; Max-Age=2592000; SameSite=Lax"
    }

    useEffect(() => {
        setMounted(true)
        const isUnlocked = 
            process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
            sessionStorage.getItem("helix_session_unlocked") === "true" ||
            localStorage.getItem("helix_session_unlocked") === "true" ||
            document.cookie.includes("helix_session_unlocked=true")
        if (isUnlocked) {
            setIsLocked(false)
            sessionStorage.setItem("helix_session_unlocked", "true")
            localStorage.setItem("helix_session_unlocked", "true")
            document.cookie = "helix_session_unlocked=true; Path=/; Max-Age=2592000; SameSite=Lax"
        }
    }, [])

    const unlock = () => {
        setIsLocked(false)
        persistUnlockedState()
    }

    const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
    const isExcluded = pathname === '/access_request'
    const shouldBypassLock = shouldBypassSessionLock(pathname)

    if (!mounted) return null

    return (
        <SessionLockContext.Provider value={{ isLocked, unlock }}>
            {isLocked && !isExcluded && !shouldBypassLock ? (
                <LandingPage onUnlock={unlock} />
            ) : (
                children
            )}
        </SessionLockContext.Provider>
    )
}

export function useSessionLock() {
    const context = useContext(SessionLockContext)
    if (context === undefined) {
        throw new Error("useSessionLock must be used within a SessionLockProvider")
    }
    return context
}
