"use server"

import { dispatchSemanticAction } from "./semantic-actions";

/**
 * Server action to fetch the current audit trail for agent activity.
 */
export async function getAuditTrailAction() {
    try {
        const results = await dispatchSemanticAction('AuditAgentActivity', {});
        return { success: true, ...results };
    } catch (error) {
        console.error("Failed to fetch audit trail:", error);
        return { success: false, message: "Internal server error" };
    }
}

/**
 * Server action to veto a pending agentic action.
 */
export async function vetoAction(actionId: string, reason: string) {
    try {
        const results = await dispatchSemanticAction('VetoGovernanceAction', { actionId, reason });
        return { success: true, ...results };
    } catch (error) {
        console.error("Failed to veto action:", error);
        return { success: false, message: "Internal server error" };
    }
}

/**
 * Server action to revert a previously executed action.
 */
export async function revertAction(actionId: string) {
    try {
        const results = await dispatchSemanticAction('RevertGovernanceAction', { actionId });
        return { success: true, ...results };
    } catch (error) {
        console.error("Failed to revert action:", error);
        return { success: false, message: "Internal server error" };
    }
}
