import type { ProgramFleetSnapshot } from "@helix/protocol"

/**
 * Service seam for the Program Fleet overview. The mock builds the snapshot from
 * the static portfolio catalog; a real implementation would query programs,
 * protocols, lifecycle state, open gates, and live agent activity from the
 * backend. Components depend only on this seam.
 */
export interface ProgramFleetService {
    load(): Promise<ProgramFleetSnapshot>
}
