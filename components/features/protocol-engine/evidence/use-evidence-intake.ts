"use client"

import * as React from "react"
import type { EvidenceQuery } from "@helix/protocol"
import type {
    EvidenceIntakeService,
    EvidenceIntakeSnapshot,
} from "./evidence-service"
import { createMockEvidenceIntakeService } from "./mock-evidence-service"

interface UseEvidenceIntakeResult {
    snapshot: EvidenceIntakeSnapshot | null
    isLoading: boolean
    search: (query: EvidenceQuery) => void
    ground: (sourceId: string) => void
    unground: (sourceId: string) => void
}

export function useEvidenceIntake(
    protocolId?: string,
    service?: EvidenceIntakeService,
): UseEvidenceIntakeResult {
    const svc = React.useMemo(
        () => service ?? createMockEvidenceIntakeService(protocolId),
        [service, protocolId],
    )
    const [snapshot, setSnapshot] = React.useState<EvidenceIntakeSnapshot | null>(
        null,
    )
    const [isLoading, setIsLoading] = React.useState(true)

    const mountedRef = React.useRef(true)
    React.useEffect(() => {
        mountedRef.current = true
        return () => {
            mountedRef.current = false
        }
    }, [])

    React.useEffect(() => {
        let active = true
        setIsLoading(true)
        svc.load().then((s) => {
            if (active) {
                setSnapshot(s)
                setIsLoading(false)
            }
        })
        return () => {
            active = false
        }
    }, [svc])

    const search = React.useCallback(
        (query: EvidenceQuery) => {
            // Surface the searching state immediately, then resolve.
            setSnapshot((prev) => (prev ? { ...prev, isSearching: true } : prev))
            svc.search(query)
                .then((s) => {
                    if (mountedRef.current) setSnapshot(s)
                })
                .catch(() => {
                    // Clear the optimistic searching flag on failure so the
                    // input never latches disabled against a live service.
                    if (mountedRef.current) {
                        setSnapshot((prev) =>
                            prev ? { ...prev, isSearching: false } : prev,
                        )
                    }
                })
        },
        [svc],
    )

    const ground = React.useCallback(
        (sourceId: string) => {
            svc.ground(sourceId).then((s) => {
                if (mountedRef.current) setSnapshot(s)
            })
        },
        [svc],
    )

    const unground = React.useCallback(
        (sourceId: string) => {
            svc.unground(sourceId).then((s) => {
                if (mountedRef.current) setSnapshot(s)
            })
        },
        [svc],
    )

    return { snapshot, isLoading, search, ground, unground }
}
