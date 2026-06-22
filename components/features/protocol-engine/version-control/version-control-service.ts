import type { ProtocolBranch, ProtocolCommit } from "@helix/protocol"

/** Everything the Version Control surface renders for one protocol. */
export interface VersionControlSnapshot {
    protocolTitle: string
    branches: ProtocolBranch[]
    /** Commits across all branches, newest first. */
    commits: ProtocolCommit[]
    /** Branch currently selected in the UI. */
    activeBranch: string
}

/**
 * Service seam for Version Control. The mock returns typed fixtures; a real
 * implementation would back this with the git-style document server. Components
 * depend only on this interface so swapping mock → live is a provider swap.
 */
export interface VersionControlService {
    load(): Promise<VersionControlSnapshot>
    selectBranch(branch: string): Promise<VersionControlSnapshot>
}
