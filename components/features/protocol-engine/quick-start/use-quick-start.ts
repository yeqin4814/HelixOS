"use client"

import * as React from "react"
import type { ProtocolFocus } from "@helix/protocol"
import type {
    QuickStartService,
    QuickStartSnapshot,
} from "./quick-start-service"
import { createMockQuickStartService } from "./mock-quick-start-service"

export function useQuickStart(
    focus?: ProtocolFocus,
    service?: QuickStartService,
): {
    snapshot: QuickStartSnapshot | null
    isLoading: boolean
} {
    const svc = React.useMemo(
        () => service ?? createMockQuickStartService(focus),
        [service, focus],
    )
    const [snapshot, setSnapshot] = React.useState<QuickStartSnapshot | null>(
        null,
    )
    const [isLoading, setIsLoading] = React.useState(true)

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

    return { snapshot, isLoading }
}
