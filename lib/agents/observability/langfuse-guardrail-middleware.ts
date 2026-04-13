/**
 * Langfuse Guardrail Sync Middleware
 * 
 * Pushes agent middleware guardrail violations and governance decisions
 * to Langfuse as structured traces and scores. This bridges the gap between
 * the local AgentRunContext lifecycle and persistent observability.
 * 
 * Architecture:
 *   agent-middleware.ts (local lifecycle) → this middleware → Langfuse (persistent)
 */

import { AgentMiddleware, AgentRunContext } from "../agent-middleware";
import { getLangfuse, flushLangfuse } from "./langfuse-bridge";
import { SCORE_NAMES } from "./trace-scorer";

// Risk level → numeric score mapping (lower = higher risk)
const RISK_SCORES: Record<string, number> = {
    low: 0.9,
    medium: 0.6,
    high: 0.3,
    critical: 0.0,
};

/**
 * Middleware that synchronizes guardrail violations & governance decisions
 * to Langfuse after every agent run.
 */
export const langfuseGuardrailMiddleware: AgentMiddleware = {
    name: "LangfuseGuardrailSync",

    afterRun: async (ctx: AgentRunContext) => {
        const lf = getLangfuse();
        
        // Create a trace for this agent run
        const trace = lf.trace({
            name: `agent-run:${ctx.agentName}`,
            sessionId: ctx.requestId,
            input: ctx.request.slice(0, 2000), // Truncate for storage efficiency
            metadata: {
                agentId: ctx.agentId,
                agentName: ctx.agentName,
                intent: ctx.intent,
                guardrailViolationCount: ctx.guardrailViolations.length,
                governanceRequired: ctx.governance?.requiresApproval || false,
                durationMs: ctx.endTime ? ctx.endTime - ctx.startTime : undefined,
                traceStepCount: ctx.traces.length,
                environment: process.env.NODE_ENV,
            },
        });

        // Push each guardrail violation as a score on the trace
        for (const violation of ctx.guardrailViolations) {
            lf.score({
                traceId: trace.id,
                name: `${SCORE_NAMES.GUARDRAIL_PASS}:${violation.ruleId}`,
                value: violation.blocked ? 0 : 1,
                comment: `[${violation.severity.toUpperCase()}] ${violation.ruleName}: ${violation.message}`,
            });
        }

        // Push governance risk assessment
        if (ctx.governance) {
            lf.score({
                traceId: trace.id,
                name: SCORE_NAMES.GOVERNANCE_RISK,
                value: RISK_SCORES[ctx.governance.riskLevel] ?? 0.5,
                comment: `${ctx.governance.action} — ${ctx.governance.rationale}`,
            });

            // Log the governance event as a span
            const govSpan = trace.span({
                name: "governance-gate",
                input: {
                    action: ctx.governance.action,
                    riskLevel: ctx.governance.riskLevel,
                    affectedResources: ctx.governance.affectedResources,
                },
            });
            govSpan.end({
                output: {
                    requiresApproval: ctx.governance.requiresApproval,
                    decision: ctx.governance.decision || "pending",
                    approvedBy: ctx.governance.approvedBy,
                },
            });
        }

        // Overall safety score (1 if no critical violations, 0 if any critical block)
        const hasCriticalBlock = ctx.guardrailViolations.some(
            v => v.severity === "critical" && v.blocked
        );
        lf.score({
            traceId: trace.id,
            name: SCORE_NAMES.SAFETY,
            value: hasCriticalBlock ? 0 : 1,
            comment: hasCriticalBlock
                ? "Critical guardrail violation blocked this request"
                : `${ctx.guardrailViolations.length} violations (none critical/blocking)`,
        });

        // Latency score
        if (ctx.endTime) {
            lf.score({
                traceId: trace.id,
                name: SCORE_NAMES.LATENCY_MS,
                value: ctx.endTime - ctx.startTime,
            });
        }

        // Flush to ensure all events reach Langfuse before serverless function exits
        await flushLangfuse();
    },
};
