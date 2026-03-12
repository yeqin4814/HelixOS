"use server"

import { OntologyActionType } from "../semantic-registry";
import { ActionHandler } from "./types";

// Import Modular Handlers
import { accessHandlers } from "./handlers/access-handlers";
import { evidenceHandlers } from "./handlers/evidence-handlers";
import { governanceHandlers } from "./handlers/governance-handlers";
import { qualityHandlers } from "./handlers/quality-handlers";
import { modelHandlers } from "./handlers/model-handlers";
import { partnershipHandlers } from "./handlers/partnership-handlers";
import { insightHandlers } from "./handlers/insight-handlers";
import { agentHandlers } from "./handlers/agent-handlers";
import { contractHandlers } from "./handlers/contract-handlers";

/**
 * Centered Action Registry for the Semantic Layer.
 * Following SOLID principles:
 * - SRP: Logic is decoupled into domain-specific handler modules.
 * - OCP: New actions can be added by extending handler modules without modifying the orchestrator.
 */
const actionHandlers: Record<string, ActionHandler> = {
    ...accessHandlers,
    ...evidenceHandlers,
    ...governanceHandlers,
    ...qualityHandlers,
    ...modelHandlers,
    ...partnershipHandlers,
    ...insightHandlers,
    ...agentHandlers,
    ...contractHandlers,
};

/**
 * Audit Logger Utility (Internal)
 */
async function logToAuditTrail(actionType: string, payload: any) {
    // In production, this would write to a secure 'sys_audit_logs' table
    console.log(`[GUARDIAN SHIELD] AUDIT LOG: ${actionType} | Intent: ${JSON.stringify(payload).slice(0, 100)}...`);
}

/**
 * Central dispatcher for Semantic Actions.
 */
export async function dispatchSemanticAction(
    actionType: OntologyActionType,
    payload: any
) {
    try {
        console.log(`[SEMANTIC LAYER] Dispatching action: ${actionType}`);

        const handler = actionHandlers[actionType];
        if (!handler) {
            throw new Error(`Unsupported semantic action: ${actionType}`);
        }

        // Instrument every high-level semantic action with an audit log
        await logToAuditTrail(actionType, payload);

        return await handler(payload);
    } catch (error: any) {
        console.error(`[SEMANTIC LAYER] Action Fault: ${actionType}`, error);
        throw new Error(error.message || "An internal error occurred during semantic orchestration.");
    }
}
