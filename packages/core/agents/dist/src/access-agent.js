import { AccessRequestEntity } from "@/lib/domain/entities/access-request";
import { accessPlatformOrchestrator } from "./access/access-orchestrator";
const ACCESS_EVALUATION_TIMEOUT_MS = 15000;
/**
 * AccessAgentAdapter
 *
 * Implements the IEvaluatorService Port.
 * Wraps the AI logic for data access evaluation.
 */
export class AccessAgentAdapter {
    async evaluate(request) {
        var _a, _b, _c, _d, _e, _f, _g;
        const props = request.toJSON();
        try {
            // Use the new Framework-based Orchestrator
            const message = `Evaluate access request from ${props.requesterName} (Role: ${props.userRole}) for asset ${props.assetName} (${props.assetId}). Intent: ${props.planOfUse}`;
            const result = await Promise.race([
                accessPlatformOrchestrator.generateText(message),
                new Promise((_, reject) => {
                    setTimeout(() => reject(new Error(`Access evaluation timed out after ${ACCESS_EVALUATION_TIMEOUT_MS}ms`)), ACCESS_EVALUATION_TIMEOUT_MS);
                })
            ]);
            // Map the framework state back to the legacy EvaluationResult structure
            const state = result.state;
            const status = ((_a = state.results.gatekeeper) === null || _a === void 0 ? void 0 : _a.status) === "APPROVED" ||
                ((_b = state.results.gatekeeper) === null || _b === void 0 ? void 0 : _b.status) === "REJECTED" ||
                ((_c = state.results.gatekeeper) === null || _c === void 0 ? void 0 : _c.status) === "ESCALATED"
                ? state.results.gatekeeper.status
                : (((_d = state.finalResponse) === null || _d === void 0 ? void 0 : _d.includes("APPROVED")) ? "APPROVED" : "ESCALATED");
            return {
                status,
                reasoning: ((_e = state.results.gatekeeper) === null || _e === void 0 ? void 0 : _e.reasoning) || [state.finalResponse || "Access evaluation complete."],
                riskScore: ((_f = state.results.gatekeeper) === null || _f === void 0 ? void 0 : _f.riskScore) || 50,
                approvedDuration: ((_g = state.results.gatekeeper) === null || _g === void 0 ? void 0 : _g.approvedDuration) || "6 months"
            };
        }
        catch (error) {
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
export async function evaluateAccessRequest(request) {
    const adapter = new AccessAgentAdapter();
    const entity = new AccessRequestEntity(Object.assign(Object.assign({ id: "legacy" }, request), { status: "PENDING", reasoning: [], timestamp: new Date().toISOString(), riskScore: 0 }));
    return await adapter.evaluate(entity);
}
//# sourceMappingURL=access-agent.js.map