"use client"

import { useState, useEffect, useSyncExternalStore } from "react"

/**
 * Hook to detect user's preference for reduced motion
 * Respects the prefers-reduced-motion media query
 */
export function useReducedMotion(): boolean {
    // Use useSyncExternalStore for SSR-safe subscription to media query
    const prefersReducedMotion = useSyncExternalStore(
        (callback) => {
            if (typeof window === "undefined") return () => { }
            const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
            mediaQuery.addEventListener("change", callback)
            return () => mediaQuery.removeEventListener("change", callback)
        },
        () => {
            if (typeof window === "undefined") return false
            return window.matchMedia("(prefers-reduced-motion: reduce)").matches
        },
        () => false // Server snapshot
    )

    return prefersReducedMotion
}
