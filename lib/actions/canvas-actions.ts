"use server"

import { dispatchSemanticAction } from "./semantic-actions";

/**
 * Server action to suggest a new node for the research canvas based on user intent.
 */
export async function proposeCanvasNodeAction(planId: string, nodeType: string, intent: string) {
    try {
        const results = await dispatchSemanticAction('ProposeCanvasNode', { planId, nodeType, intent });
        return { success: true, ...results };
    } catch (error) {
        console.error("Failed to propose canvas node:", error);
        return { success: false, message: "Internal server error" };
    }
}

/**
 * Server action to sync the current canvas state.
 */
export async function syncCanvasStateAction(planId: string) {
    try {
        const results = await dispatchSemanticAction('SyncCanvasState', { planId });
        return { success: true, ...results };
    } catch (error) {
        console.error("Failed to sync canvas state:", error);
        return { success: false, message: "Internal server error" };
    }
}

/**
 * Server action to auto-expand a specific node with sub-protocols.
 */
export async function autoExpandPlanAction(planId: string, nodeId: string) {
    try {
        const results = await dispatchSemanticAction('AutoExpandPlan', { planId, nodeId });
        return { success: true, ...results };
    } catch (error) {
        console.error("Failed to auto-expand plan:", error);
        return { success: false, message: "Internal server error" };
    }
}
