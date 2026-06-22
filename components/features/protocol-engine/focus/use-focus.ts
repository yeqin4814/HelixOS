"use client"

import * as React from "react"
import type { ProtocolFocus } from "@helix/protocol"

const STORAGE_KEY = "helix.protocol.focus"
const EMPTY: ProtocolFocus = { therapeuticAreaIds: [], programIds: [] }

function toggle(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export interface UseFocusResult {
    focus: ProtocolFocus
    toggleTherapeuticArea: (id: string) => void
    toggleProgram: (id: string) => void
    clear: () => void
}

/**
 * Persistent focus selection (therapeutic areas / programs) backed by
 * localStorage. Hydration is deferred to an effect so SSR markup matches the
 * first client render (always EMPTY), then we adopt the stored value — avoiding
 * a hydration mismatch. Writes happen only on explicit user actions, so the
 * hydrate effect can never be clobbered by an initial empty write.
 */
export function useFocus(): UseFocusResult {
    const [focus, setFocus] = React.useState<ProtocolFocus>(EMPTY)

    React.useEffect(() => {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            if (!raw) return
            const parsed = JSON.parse(raw) as Partial<ProtocolFocus>
            const allStrings = (v: unknown): v is string[] =>
                Array.isArray(v) && v.every((x) => typeof x === "string")
            if (
                allStrings(parsed.therapeuticAreaIds) &&
                allStrings(parsed.programIds)
            ) {
                setFocus({
                    therapeuticAreaIds: parsed.therapeuticAreaIds,
                    programIds: parsed.programIds,
                })
            }
        } catch {
            // Corrupt/unavailable storage — fall back to EMPTY (no focus).
        }
    }, [])

    const commit = React.useCallback(
        (next: (prev: ProtocolFocus) => ProtocolFocus) => {
            setFocus((prev) => {
                const value = next(prev)
                try {
                    window.localStorage.setItem(
                        STORAGE_KEY,
                        JSON.stringify(value),
                    )
                } catch {
                    // Ignore storage write failures (private mode, quota).
                }
                return value
            })
        },
        [],
    )

    const toggleTherapeuticArea = React.useCallback(
        (id: string) => {
            commit((prev) => ({
                ...prev,
                therapeuticAreaIds: toggle(prev.therapeuticAreaIds, id),
            }))
        },
        [commit],
    )

    const toggleProgram = React.useCallback(
        (id: string) => {
            commit((prev) => ({
                ...prev,
                programIds: toggle(prev.programIds, id),
            }))
        },
        [commit],
    )

    const clear = React.useCallback(() => {
        commit(() => ({ therapeuticAreaIds: [], programIds: [] }))
    }, [commit])

    return { focus, toggleTherapeuticArea, toggleProgram, clear }
}
