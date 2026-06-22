// Quick-start data for the protocol-engine launcher hero (Resume / Priorities /
// Suggested). The service returns typed item groups with a navigation *intent*
// (a discriminated `action`); the page maps each action to a concrete
// navigation/agent call so the launcher shell stays presentational.

/** What a quick-start item does when clicked — interpreted by the page. */
export type QuickStartAction =
    | { kind: "resume-protocol"; protocolId: string }
    | { kind: "open-gate"; protocolId: string }
    | { kind: "suggested-intent"; prompt: string }

export interface QuickStartItem {
    id: string
    label: string
    /** Right-aligned secondary text, e.g. "2h ago", "3 open gates". */
    meta?: string
    action: QuickStartAction
}

export interface QuickStartSnapshot {
    /** Recently-touched protocols to pick up where the user left off. */
    resume: QuickStartItem[]
    /** Time-sensitive, high-priority items (open HITL gates). */
    priorities: QuickStartItem[]
    /** Suggested next ideas / actions. */
    suggested: QuickStartItem[]
}

/**
 * Service seam for launcher quick-start content. The mock derives items from the
 * static portfolio catalog; a real implementation would read recent activity,
 * the gate queue, and a recommendation feed. Components depend only on this seam.
 */
export interface QuickStartService {
    load(): Promise<QuickStartSnapshot>
}
