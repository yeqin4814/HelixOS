"use client"

import * as React from "react"
import type { ProgramFleetSnapshot } from "@helix/protocol"
import type { ProgramFleetService } from "./fleet-service"
import { createMockProgramFleetService } from "./mock-fleet-service"

export function useProgramFleet(service?: ProgramFleetService): {
    snapshot: ProgramFleetSnapshot | null
    isLoading: boolean
} {
    const svc = React.useMemo(
        () => service ?? createMockProgramFleetService(),
        [service],
    )
    const [snapshot, setSnapshot] = React.useState<ProgramFleetSnapshot | null>(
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
