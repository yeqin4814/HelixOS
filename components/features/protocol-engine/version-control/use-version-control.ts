"use client"

import * as React from "react"
import type {
    VersionControlService,
    VersionControlSnapshot,
} from "./version-control-service"
import { createMockVersionControlService } from "./mock-version-control-service"

interface UseVersionControlResult {
    snapshot: VersionControlSnapshot | null
    isLoading: boolean
    selectBranch: (branch: string) => void
}

export function useVersionControl(
    protocolId?: string,
    service?: VersionControlService,
): UseVersionControlResult {
    const svc = React.useMemo(
        () => service ?? createMockVersionControlService(protocolId),
        [service, protocolId],
    )
    const [snapshot, setSnapshot] = React.useState<VersionControlSnapshot | null>(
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

    const selectBranch = React.useCallback(
        (branch: string) => {
            svc.selectBranch(branch).then((s) => {
                if (mountedRef.current) setSnapshot(s)
            })
        },
        [svc],
    )

    return { snapshot, isLoading, selectBranch }
}
