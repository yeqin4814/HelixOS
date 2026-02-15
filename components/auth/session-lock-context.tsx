"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import { LockScreen } from "@/components/auth/lock-screen"

interface SessionLockContextType {
    isLocked: boolean
    unlock: () => void
}

const SessionLockContext = createContext<SessionLockContextType | undefined>(undefined)

export function SessionLockProvider({ children }: { children: ReactNode }) {
    const [isLocked, setIsLocked] = useState(true)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        const isUnlocked = localStorage.getItem("helix_session_unlocked") === "true"
        if (isUnlocked) {
            setIsLocked(false)
        }
    }, [])

    const unlock = () => {
        setIsLocked(false)
        localStorage.setItem("helix_session_unlocked", "true")
    }

    if (!mounted) return null

    return (
        <SessionLockContext.Provider value={{ isLocked, unlock }}>
            {isLocked ? (
                <LockScreen onUnlock={unlock} />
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
