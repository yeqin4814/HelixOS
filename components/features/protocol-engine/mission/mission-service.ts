import type { MissionControlSnapshot } from "@helix/protocol"

/**
 * Service seam for Mission Control. The mock returns typed fixtures; a real
 * implementation would aggregate KPIs, live swarm state, and branch status from
 * the backend. Components depend only on this seam.
 */
export interface MissionControlService {
    load(): Promise<MissionControlSnapshot>
}
