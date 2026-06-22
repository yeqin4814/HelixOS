// @helix/protocol — program portfolio types (fleet navigation).
//
// The protocol engine does not author a single protocol in isolation. The unit
// of work is a development PROGRAM (one compound, possibly several indications)
// that owns a portfolio of protocols across phases, grouped under a therapeutic
// area. These types model that hierarchy so the engine can present a fleet
// overview and scope the authoring tools to one selected protocol.

import type { AgentId } from "../dom/block-types"
import type { LifecycleState } from "../lifecycle/lifecycle-types"

/** Clinical development phase of a study/protocol. */
export type StudyPhase =
    | "preclinical"
    | "phase-1"
    | "phase-1b"
    | "phase-2"
    | "phase-3"
    | "phase-4"

export const STUDY_PHASE_LABELS: Record<StudyPhase, string> = {
    preclinical: "Preclinical",
    "phase-1": "Phase I",
    "phase-1b": "Phase Ib",
    "phase-2": "Phase II",
    "phase-3": "Phase III",
    "phase-4": "Phase IV",
}

/** A single protocol/study within a program. */
export interface ProtocolSummary {
    id: string
    /** Study number, e.g. "HLX-204-201". */
    studyCode: string
    title: string
    phase: StudyPhase
    indication: string
    lifecycle: LifecycleState
    /** HITL gates awaiting a human decision (FR-2). */
    openGateCount: number
    /** Agents currently active on this protocol. */
    activeAgents: AgentId[]
    /** ISO-8601 last-activity timestamp. */
    updatedAt: string
}

/** A drug-development program (one compound, possibly several indications). */
export interface Program {
    id: string
    /** Compound / asset code, e.g. "HLX-204". */
    compoundCode: string
    name: string
    protocols: ProtocolSummary[]
}

/** Top-level therapeutic-area grouping over programs. */
export interface TherapeuticArea {
    id: string
    name: string
    programs: Program[]
}

/** Program-level KPIs rolled up across the portfolio fleet. */
export interface FleetKpis {
    /** Total protocols across the portfolio. */
    totalProtocols: number
    /** Protocols not yet in a terminal (archived) lifecycle state. */
    inFlight: number
    /** Sum of open HITL gates across the fleet. */
    openGates: number
    /** Distinct agents active across the fleet. */
    activeAgents: number
}

export interface ProgramFleetSnapshot {
    therapeuticAreas: TherapeuticArea[]
    kpis: FleetKpis
}

/**
 * Resolved location of a protocol within the portfolio hierarchy — used to
 * render the active-protocol breadcrumb (TA › Program › Protocol) once a
 * protocol is selected from the fleet.
 */
export interface ActiveProtocolContext {
    therapeuticArea: TherapeuticArea
    program: Program
    protocol: ProtocolSummary
}

/**
 * The user's focus selection — which therapeutic areas and/or programs they
 * are actively working on. An empty focus (both arrays empty) means "all".
 * Selecting a TA includes all its programs; selecting individual programs
 * includes just those.
 */
export interface ProtocolFocus {
    therapeuticAreaIds: string[]
    programIds: string[]
}

