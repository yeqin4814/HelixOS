"use client"

import * as React from "react"
import type { MissionControlSnapshot } from "@helix/protocol"
import type { MissionControlService } from "./mission-service"
import { createMockMissionControlService } from "./mock-mission-service"

export function useMissionControl(
    protocolId?: string,
    service?: MissionControlService,
): {
    snapshot: MissionControlSnapshot | null
    isLoading: boolean
} {
    const svc = React.useMemo(
        () => service ?? createMockMissionControlService(protocolId),
        [service, protocolId],
    )
    const [snapshot, setSnapshot] = React.useState<MissionControlSnapshot | null>(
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
