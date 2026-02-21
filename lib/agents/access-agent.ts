import { generateText } from "ai";
import { defaultModel } from "./voltagent-config";
import { IEvaluatorService, EvaluationResult } from "../domain/ports/evaluator-service";
import { AccessRequestEntity } from "../domain/entities/access-request";

export interface AccessRequest {
    userId?: string;
    assetId: string;
    assetName: string;
    requesterName: string;
    planOfUse: string;
    userRole: string;
}

export interface AccessDecision {
    status: "APPROVED" | "REJECTED" | "ESCALATED";
    reasoning: string[];
    riskScore: number;
    approvedDuration?: string;
}

import { accessPlatformOrchestrator } from "./access/access-orchestrator";

/**
 * AccessAgentAdapter
 * 
 * Implements the IEvaluatorService Port.
 * Wraps the AI logic for data access evaluation.
 */
export class AccessAgentAdapter implements IEvaluatorService {
    async evaluate(request: AccessRequestEntity): Promise<EvaluationResult> {
        const props = request.toJSON();

        try {
            // Use the new Framework-based Orchestrator
            const message = `Evaluate access request from ${props.requesterName} (Role: ${props.userRole}) for asset ${props.assetName} (${props.assetId}). Intent: ${props.planOfUse}`;
            const result = await accessPlatformOrchestrator.generateText(message);

            // Map the framework state back to the legacy EvaluationResult structure
            const state = result.state;
            const status = state.results.gatekeeper?.status || (state.finalResponse?.includes('APPROVED') ? 'APPROVED' : 'ESCALATED');

            return {
                status: status as any,
                reasoning: state.results.gatekeeper?.reasoning || [state.finalResponse || "Access evaluation complete."],
                riskScore: state.results.gatekeeper?.riskScore || 50,
                approvedDuration: state.results.gatekeeper?.approvedDuration || "6 months"
            };
        } catch (error: any) {
            console.error("Access Evaluation via Orchestrator Failed:", error);
            // Fallback to minimal safe evaluation
            return {
                status: "ESCALATED",
                reasoning: ["System error during orchestration. Escalating for manual review."],
                riskScore: 100
            };
        }
    }
}

// Legacy export for compatibility during transition
export async function evaluateAccessRequest(request: AccessRequest): Promise<AccessDecision> {
    const adapter = new AccessAgentAdapter();
    const entity = new AccessRequestEntity({
        id: "legacy",
        ...request,
        status: "PENDING",
        reasoning: [],
        timestamp: new Date().toISOString(),
        riskScore: 0
    });
    return await adapter.evaluate(entity) as AccessDecision;
}
