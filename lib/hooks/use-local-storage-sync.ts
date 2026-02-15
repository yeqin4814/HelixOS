import { useEffect, useState } from "react"

/**
 * Custom hook to synchronize React state with localStorage.
 * 
 * - On mount: hydrates state from localStorage (if key exists)
 * - On state change: persists state to localStorage
 * - Skips the initial mount write to avoid overwriting localStorage with initial state
 * 
 * @param key - The localStorage key
 * @param state - Current state value
 * @param setState - State setter function
 */
export function useLocalStorageSync<T>(key: string, state: T, setState: React.Dispatch<React.SetStateAction<T>>) {
    const [isHydrated, setIsHydrated] = useState(false)

    // Hydrate from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem(key)
        if (stored) {
            try {
                setState(JSON.parse(stored))
            } catch (e) {
                console.error(`Failed to parse localStorage key "${key}"`, e)
            }
        }
        setIsHydrated(true)
    }, [key]) // setState is stable

    // Persist to localStorage
    useEffect(() => {
        if (isHydrated) {
            localStorage.setItem(key, JSON.stringify(state))
        }
    }, [key, state, isHydrated])

    return isHydrated
}
