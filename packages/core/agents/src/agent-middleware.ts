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

import { GuardrailRule, AgentTrace, ToolCall } from './types';
import { TraceContext, createTraceContext } from './observability/trace-context';

// =============================================================================
// Core Types
// =============================================================================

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
    runId?: string; // Legacy/Mastra compatibility alias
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

// =============================================================================
// Middleware Interface
// =============================================================================

export interface AgentMiddleware {
    name: string;
    beforeRun?(context: AgentRunContext): Promise<void>;
    afterClassify?(context: AgentRunContext): Promise<void>;
    afterDispatch?(context: AgentRunContext): Promise<void>;
    beforeSynthesis?(context: AgentRunContext): Promise<void>;
    afterRun?(context: AgentRunContext): Promise<void>;
}

// =============================================================================
// Built-in Middleware: Reasoning Trace Emitter
// =============================================================================

export const reasoningTraceMiddleware: AgentMiddleware = {
    name: 'ReasoningTraceEmitter',

    beforeRun: async (ctx) => {
        ctx.traces.push({
            id: `trace-${Date.now()}-init`,
            agent: ctx.agentName,
            stage: 'classify',
            status: 'running',
            message: `Analyzing request intent…`,
            timestamp: Date.now(),
        });
    },

    afterClassify: async (ctx) => {
        // Mark classify as done, start dispatch
        const classifyTrace = ctx.traces.find(t => t.stage === 'classify' && t.status === 'running');
        if (classifyTrace) {
            classifyTrace.status = 'completed';
            classifyTrace.message = `Intent classified: ${ctx.intent || 'general'}`;
            classifyTrace.duration = `${Date.now() - classifyTrace.timestamp}ms`;
        }
        ctx.traces.push({
            id: `trace-${Date.now()}-dispatch`,
            agent: ctx.agentName,
            stage: 'dispatch',
            status: 'running',
            message: `Executing domain strategy…`,
            timestamp: Date.now(),
        });
    },

    afterDispatch: async (ctx) => {
        const dispatchTrace = ctx.traces.find(t => t.stage === 'dispatch' && t.status === 'running');
        if (dispatchTrace) {
            dispatchTrace.status = 'completed';
            dispatchTrace.message = `Strategy execution complete`;
            dispatchTrace.duration = `${Date.now() - dispatchTrace.timestamp}ms`;
        }
    },

    beforeSynthesis: async (ctx) => {
        ctx.traces.push({
            id: `trace-${Date.now()}-synth`,
            agent: ctx.agentName,
            stage: 'synthesize',
            status: 'running',
            message: `Synthesizing response with ontology constraints…`,
            timestamp: Date.now(),
        });
    },

    afterRun: async (ctx) => {
        const synthTrace = ctx.traces.find(t => t.stage === 'synthesize' && t.status === 'running');
        if (synthTrace) {
            synthTrace.status = 'completed';
            synthTrace.message = `Response synthesized`;
            synthTrace.duration = `${Date.now() - synthTrace.timestamp}ms`;
        }
        ctx.endTime = Date.now();
    },
};

// =============================================================================
// Built-in Middleware: Input Guardrails
// =============================================================================

const DEFAULT_GUARDRAILS: GuardrailRule[] = [
    {
        id: 'gr-pii-shield',
        name: 'PII Shield',
        description: 'Blocks requests containing potential personally identifiable information',
        enabled: true,
        violations: 0,
        severity: 'critical',
        requiresApproval: false,
    },
    {
        id: 'gr-scope-limit',
        name: 'Scope Boundary',
        description: 'Ensures requests stay within the agent domain',
        enabled: true,
        violations: 0,
        severity: 'warning',
        requiresApproval: false,
    },
    {
        id: 'gr-token-budget',
        name: 'Token Budget',
        description: 'Prevents excessive token consumption per request',
        enabled: true,
        violations: 0,
        severity: 'info',
        requiresApproval: false,
    },
];

const PII_PATTERNS = /\b(?:\d{3}-\d{2}-\d{4}|\d{16}|[A-Z]{2}\d{6,8})\b/;

export const inputGuardrailMiddleware: AgentMiddleware = {
    name: 'InputGuardrails',

    beforeRun: async (ctx) => {
        // PII Shield check
        if (PII_PATTERNS.test(ctx.request)) {
            ctx.guardrailViolations.push({
                ruleId: 'gr-pii-shield',
                ruleName: 'PII Shield',
                severity: 'critical',
                message: 'Request contains potential PII patterns. Blocked for safety.',
                blocked: true,
            });
            ctx.traces.push({
                id: `trace-${Date.now()}-guardrail`,
                agent: ctx.agentName,
                stage: 'guardrail',
                status: 'failed',
                message: '🛡️ PII Shield activated — request blocked',
                timestamp: Date.now(),
            });
        }

        // Token budget check (simple heuristic: very long requests)
        if (ctx.request.length > 5000) {
            ctx.guardrailViolations.push({
                ruleId: 'gr-token-budget',
                ruleName: 'Token Budget',
                severity: 'warning',
                message: 'Request exceeds recommended length. May consume excessive tokens.',
                blocked: false,
            });
        }
    },
};

// =============================================================================
// Built-in Middleware: Governance Gate
// =============================================================================

const HIGH_RISK_INTENTS = ['policy-change', 'data-deletion', 'access-grant', 'contract-modification'];

export const governanceGateMiddleware: AgentMiddleware = {
    name: 'GovernanceGate',

    afterDispatch: async (ctx) => {
        const isHighRisk = HIGH_RISK_INTENTS.includes(ctx.intent || '');
        if (isHighRisk) {
            ctx.governance = {
                action: `Agent "${ctx.agentName}" proposes: ${ctx.intent}`,
                riskLevel: 'high',
                affectedResources: Object.keys(ctx.results),
                rationale: `Intent "${ctx.intent}" is classified as high-risk and requires human approval.`,
                requiresApproval: true,
            };
            ctx.traces.push({
                id: `trace-${Date.now()}-governance`,
                agent: ctx.agentName,
                stage: 'governance',
                status: 'approval_required',
                message: `⚖️ Governance gate triggered — awaiting approval`,
                timestamp: Date.now(),
            });
        }
    },
};

// =============================================================================
// Pipeline Runner
// =============================================================================

import { langfuseGuardrailMiddleware } from './observability/langfuse-guardrail-middleware';

export function createAgentPipeline(...middlewares: AgentMiddleware[]): AgentMiddleware[] {
    return [
        reasoningTraceMiddleware,
        inputGuardrailMiddleware,
        governanceGateMiddleware,
        langfuseGuardrailMiddleware,
        ...middlewares
    ];
}

export function createRunContext(agentId: string, agentName: string, request: string): AgentRunContext {
    const reqId = crypto.randomUUID();
    return {
        requestId: reqId,
        runId: reqId,
        agentId,
        agentName,
        request,
        traces: [],
        guardrailViolations: [],
        errors: [],
        traceContext: createTraceContext({ agentId, agentName }),
        results: {},
        startTime: Date.now(),
    };
}

export async function runMiddlewareStage(
    stage: keyof AgentMiddleware,
    pipeline: AgentMiddleware[],
    context: AgentRunContext
): Promise<void> {
    for (const mw of pipeline) {
        const hook = mw[stage];
        if (typeof hook === 'function') {
            try {
                await (hook as (ctx: AgentRunContext) => Promise<void>)(context);
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                context.traces.push({
                    id: `trace-${Date.now()}-mw-error`,
                    agent: context.agentName,
                    stage: 'guardrail',
                    status: 'failed',
                    message: `Middleware "${mw.name}" failed at ${String(stage)}: ${message}`,
                    timestamp: Date.now(),
                });
                context.errors.push({
                    middleware: mw.name,
                    stage: String(stage),
                    error: message,
                    timestamp: Date.now(),
                });
            }
        }
    }
}

export function isBlocked(context: AgentRunContext): boolean {
    return context.guardrailViolations.some(v => v.blocked);
}

export function getBlockReason(context: AgentRunContext): string | undefined {
    const blocker = context.guardrailViolations.find(v => v.blocked);
    return blocker?.message;
}
