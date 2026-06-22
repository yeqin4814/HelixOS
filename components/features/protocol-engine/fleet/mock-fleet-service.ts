import { buildFleetSnapshot } from "@helix/protocol"
import type { ProgramFleetService } from "./fleet-service"
import { PORTFOLIO } from "./mock-portfolio"

export function createMockProgramFleetService(): ProgramFleetService {
    return {
        async load() {
            // Deep-clone so consumers can't mutate the shared catalog, and let
            // the domain derive KPIs from the tree (single source of truth).
            return buildFleetSnapshot(structuredClone(PORTFOLIO))
        },
    }
}
