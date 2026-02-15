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

/**
 * AccessAgentAdapter
 * 
 * Implements the IEvaluatorService Port.
 * Wraps the AI logic for data access evaluation.
 */
export class AccessAgentAdapter implements IEvaluatorService {
    async evaluate(request: AccessRequestEntity): Promise<EvaluationResult> {
        const { provider } = require('./voltagent-config');
        const props = request.toJSON();

        // --- PRODUCTION SIMULATION MODE ---
        if (provider === 'mock') {
            console.log("[ACCESS AGENT] Running in SIMULATION MODE (No LLM Keys found).");

            const intent = props.planOfUse.toLowerCase();
            const isCommercial = intent.includes('commercial') || intent.includes('marketing');

            if (isCommercial) {
                return {
                    status: "ESCALATED",
                    reasoning: [
                        "Simulation: Commercial intent detected in plan of use.",
                        "Policy requires manual review for commercial/marketing use cases."
                    ],
                    riskScore: 75,
                    approvedDuration: "0 days"
                };
            }

            return {
                status: "APPROVED",
                reasoning: [
                    "Simulation: Research/Standard intent detected.",
                    "Automated approval granted for non-commercial use."
                ],
                riskScore: 10,
                approvedDuration: "6 months"
            };
        }

        const prompt = `
            Evaluate the following data access request for Helix OS:
            
            USER CONTEXT:
            - User Role: ${props.userRole}
            - Asset ID: ${props.assetId}
            
            PROPOSED PLAN OF USE:
            "${props.planOfUse}"
            
            POLICY GUIDELINES:
            1. "Research" intent is generally approved for Data Scientists.
            2. "Commercial" intent (marketing, sales, launch) on research datasets REQUIRES escalation.
            3. ALLOW short justifications (e.g. "testing", "analysis", "review"). Do NOT reject based on length.
            4. High-risk requests (e.g., admin access) should be ESCALATED.
            5. DEFAULT ACCESS DURATION is "6 months".
            6. DEFAULT to APPROVED for standard business tasks unless clearly malicious.
            
            RESPONSE FORMAT (JSON):
            {
                "status": "APPROVED" | "REJECTED" | "ESCALATED",
                "reasoning": ["point 1", "point 2"],
                "riskScore": 0-100,
                "approvedDuration": "6 months"
            }
        `;

        try {
            const { text } = await generateText({
                model: defaultModel,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2,
            });

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            const jsonStr = jsonMatch ? jsonMatch[0] : text;
            const decision = JSON.parse(jsonStr) as EvaluationResult;

            return {
                status: (decision.status?.toUpperCase() as any) || "ESCALATED",
                reasoning: decision.reasoning || ["Access Agent failed to provide clear reasoning."],
                riskScore: decision.riskScore ?? 50,
                approvedDuration: decision.approvedDuration || "6 months"
            };
        } catch (error: any) {
            console.error("Access Evaluation Failed:", error);
            throw error; // Let UseCase handle escalation fallback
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
