/**
 * Agent Middleware Pipeline — Agno-Inspired Lifecycle Hooks
 *
 * Provides a composable middleware system for agent orchestrators.
 * Inspired by Agno's governance, trust, and observability patterns.
 *
 * Architecture:
 *   beforeRun → afterClassify → afterDispatch → beforeSynthesis → afterRun
 *
 * Each hook can:
 *   - Emit reasoning trace events for UI streaming
 *   - Enforce guardrail rules
 *   - Trigger governance gates (approval_required)
 */
import { TraceContext } from './observability/trace-context';
export type TraceStepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'approval_required';
export interface TraceStep {
    id: string;
    agent: string;
    stage: 'classify' | 'dispatch' | 'synthesize' | 'guardrail' | 'governance';
    status: TraceStepStatus;
    message: string;
    duration?: string;
    timestamp: number;
    metadata?: Record<string, unknown>;
}
export interface GovernanceDecision {
    action: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    affectedResources: string[];
    rationale: string;
    requiresApproval: boolean;
    approvedBy?: string;
    approvedAt?: number;
    decision?: 'approved' | 'rejected' | 'modified';
}
export interface MiddlewareError {
    middleware: string;
    stage: string;
    error: string;
    timestamp: number;
}
export interface AgentRunContext {
    requestId: string;
    runId?: string;
    agentId: string;
    agentName: string;
    request: string;
    intent?: string;
    results: Record<string, unknown>;
    traces: TraceStep[];
    governance?: GovernanceDecision;
    guardrailViolations: GuardrailViolation[];
    errors: MiddlewareError[];
    traceContext?: TraceContext;
    startTime: number;
    endTime?: number;
}
export interface GuardrailViolation {
    ruleId: string;
    ruleName: string;
    severity: 'critical' | 'warning' | 'info';
    message: string;
    blocked: boolean;
}
export interface AgentRunResult {
    text: string;
    context: AgentRunContext;
    blocked: boolean;
    blockReason?: string;
    degraded?: boolean;
    degradedReason?: string;
}
export interface AgentMiddleware {
    name: string;
    beforeRun?(context: AgentRunContext): Promise<void>;
    afterClassify?(context: AgentRunContext): Promise<void>;
    afterDispatch?(context: AgentRunContext): Promise<void>;
    beforeSynthesis?(context: AgentRunContext): Promise<void>;
    afterRun?(context: AgentRunContext): Promise<void>;
}
export declare const reasoningTraceMiddleware: AgentMiddleware;
export declare const inputGuardrailMiddleware: AgentMiddleware;
export declare const governanceGateMiddleware: AgentMiddleware;
export declare function createAgentPipeline(...middlewares: AgentMiddleware[]): AgentMiddleware[];
export declare function createRunContext(agentId: string, agentName: string, request: string): AgentRunContext;
export declare function runMiddlewareStage(stage: keyof AgentMiddleware, pipeline: AgentMiddleware[], context: AgentRunContext): Promise<void>;
export declare function isBlocked(context: AgentRunContext): boolean;
export declare function getBlockReason(context: AgentRunContext): string | undefined;
//# sourceMappingURL=agent-middleware.d.ts.map