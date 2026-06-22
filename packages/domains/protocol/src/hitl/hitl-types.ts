// @helix/protocol — Human-in-the-Loop execution gates (FR-2).
//
// The agent pipeline halts at critical architectural gates (FR-2.1) — after
// statistical boundary selection and after criteria drafting. Planners are
// presented with an interactive choice: Approve Draft, Regenerate Section with
// Prompt Tweaks, or Manually Override Content (FR-2.2).

export type HitlGateKind = "statistical-boundary" | "criteria-drafting"

export type HitlDecisionKind = "approve" | "regenerate" | "override"

export interface HitlGate {
    id: string
    kind: HitlGateKind
    /** What the swarm paused on, e.g. "Sample size & power boundary". */
    title: string
    /** Plain-language summary of the decision awaiting a human. */
    summary: string
    /** Blocks the gate is gating (the just-produced section). */
    blockIds: string[]
}

export interface HitlDecision {
    gateId: string
    kind: HitlDecisionKind
    /**
     * For "regenerate": the prompt-tweak text guiding the next pass.
     * For "override": the human replacement content.
     * Unused for "approve".
     */
    payload?: string
}
