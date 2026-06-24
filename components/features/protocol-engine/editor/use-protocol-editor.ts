"use client"

import * as React from "react"
import type { HitlDecision } from "@helix/protocol"
import type {
    ProtocolEditorService,
    ProtocolEditorSnapshot,
} from "./editor-service"
import { createMockProtocolEditorService } from "./mock-editor-service"

interface UseProtocolEditorResult {
    snapshot: ProtocolEditorSnapshot | null
    isLoading: boolean
    isBusy: boolean
    overrideBlock: (blockId: string, text: string) => void
    decideGate: (decision: HitlDecision) => void
}

/**
 * Holds editor session state for the Protocol Editor surface. Defaults to the
 * mock service; pass a live ProtocolEditorService to swap in real data.
 */
export function useProtocolEditor(
    protocolId?: string,
    service?: ProtocolEditorService,
    refreshKey?: number,
): UseProtocolEditorResult {
    // Stable per-mount service instance for the mock (keeps in-memory state).
    const svc = React.useMemo(
        () => service ?? createMockProtocolEditorService(protocolId),
        [service, protocolId],
    )

    const [snapshot, setSnapshot] = React.useState<ProtocolEditorSnapshot | null>(
        null,
    )
    const [isLoading, setIsLoading] = React.useState(true)
    const [isBusy, setIsBusy] = React.useState(false)

    // Tracks mount status so async resolutions never setState after unmount and
    // never latch isBusy on a rejected live-service call (W1).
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
    }, [svc, refreshKey])

    const runAction = React.useCallback(
        async (op: () => Promise<ProtocolEditorSnapshot>) => {
            setIsBusy(true)
            try {
                const s = await op()
                if (mountedRef.current) setSnapshot(s)
            } finally {
                if (mountedRef.current) setIsBusy(false)
            }
        },
        [],
    )

    const overrideBlock = React.useCallback(
        (blockId: string, text: string) => {
            void runAction(() => svc.overrideBlock(blockId, text))
        },
        [svc, runAction],
    )

    const decideGate = React.useCallback(
        (decision: HitlDecision) => {
            void runAction(() => svc.decideGate(decision))
        },
        [svc, runAction],
    )

    return { snapshot, isLoading, isBusy, overrideBlock, decideGate }
}
