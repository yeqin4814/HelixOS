// @helix/protocol — portfolio resolver helpers (pure, no I/O).

import type {
    ActiveProtocolContext,
    FleetKpis,
    ProgramFleetSnapshot,
    ProtocolFocus,
    TherapeuticArea,
} from "./portfolio-types"

/**
 * Resolve a protocol id to its full position in the portfolio hierarchy.
 * Returns null when the id is unknown (e.g. a stale `?protocol=` URL param).
 */
export function resolveActiveProtocol(
    therapeuticAreas: readonly TherapeuticArea[],
    protocolId: string | null | undefined,
): ActiveProtocolContext | null {
    if (!protocolId) return null
    for (const therapeuticArea of therapeuticAreas) {
        for (const program of therapeuticArea.programs) {
            const protocol = program.protocols.find((p) => p.id === protocolId)
            if (protocol) return { therapeuticArea, program, protocol }
        }
    }
    return null
}

/** Roll up fleet-level KPIs from the therapeutic-area tree. */
export function computeFleetKpis(
    therapeuticAreas: readonly TherapeuticArea[],
): FleetKpis {
    const protocols = therapeuticAreas.flatMap((ta) =>
        ta.programs.flatMap((p) => p.protocols),
    )
    const activeAgents = new Set(protocols.flatMap((p) => p.activeAgents))
    return {
        totalProtocols: protocols.length,
        inFlight: protocols.filter((p) => p.lifecycle !== "archived").length,
        openGates: protocols.reduce((sum, p) => sum + p.openGateCount, 0),
        activeAgents: activeAgents.size,
    }
}

/** Build a fleet snapshot with KPIs derived from the tree (single source). */
export function buildFleetSnapshot(
    therapeuticAreas: TherapeuticArea[],
): ProgramFleetSnapshot {
    return { therapeuticAreas, kpis: computeFleetKpis(therapeuticAreas) }
}

/** True when no focus is set (the user is working across the whole portfolio). */
export function isFocusEmpty(focus: ProtocolFocus): boolean {
    return (
        focus.therapeuticAreaIds.length === 0 && focus.programIds.length === 0
    )
}

/**
 * Narrow the portfolio tree to the user's focus. Empty focus ⇒ the full tree.
 * A focused TA contributes all its programs; otherwise only individually
 * focused programs are kept. TAs that end up with no programs are dropped.
 * Pure: never mutates the input tree.
 */
export function filterPortfolioByFocus(
    therapeuticAreas: readonly TherapeuticArea[],
    focus: ProtocolFocus,
): TherapeuticArea[] {
    if (isFocusEmpty(focus)) {
        return therapeuticAreas.map((ta) => ({ ...ta }))
    }
    const taSet = new Set(focus.therapeuticAreaIds)
    const programSet = new Set(focus.programIds)
    const result: TherapeuticArea[] = []
    for (const ta of therapeuticAreas) {
        const taFocused = taSet.has(ta.id)
        const programs = taFocused
            ? ta.programs.map((p) => ({ ...p }))
            : ta.programs
                  .filter((p) => programSet.has(p.id))
                  .map((p) => ({ ...p }))
        if (programs.length > 0) {
            result.push({ ...ta, programs })
        }
    }
    return result
}
