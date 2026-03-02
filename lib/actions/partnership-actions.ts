"use server"

import { revalidatePath } from "next/cache";
import { vendorPartnershipOrchestrator } from "../agents/partnerships/partnership-orchestrator";

export async function initiatePartnershipAction(vendorId: string, vendorName: string, actionType: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT") {
    let message = "";

    // Switch block builds targeted prompts for the Agent Framework based on UI interaction
    switch (actionType) {
        case "EVALUATE":
            message = `Pull all recent telemetry for ${vendorName} and recalculate their Capability and Partnership Readiness scores using the Radar Framework. Identify any emerging Table Stakes quality flags.`;
            break;
        case "REMEDIATE":
            message = `The vendor ${vendorName} has triggered a critical SLA breach. Organize a joint-governance workshop to perform a Root Cause Analysis and structure a remediation plan.`;
            break;
        case "OUTREACH":
            message = `Identify the top 3 capability gaps for ${vendorName}. Generate a collaborative but firm outreach email from our Data Partnerships team asking for an alignment meeting to address these prior to contract renewal.`;
            break;
        case "SENTIMENT":
            message = `Scan recent internal strategic docs and meetings regarding ${vendorName}. Analyze their NLP sentiment towards this vendor to determine the internal 'Leadership Support' alignment score.`;
            break;
        default:
            return { error: "Unknown action" };
    }

    try {
        const { text, state } = await vendorPartnershipOrchestrator.generateText(message, vendorId);

        revalidatePath('/management/partnerships');
        return {
            success: true,
            message: text,
            state: state.results
        };
    } catch (e) {
        console.error("Partnership action failed:", e);
        return { success: false, error: "Action processing failed" };
    }
}
