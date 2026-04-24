/**
 * Agent Domain Types
 *
 * SOLID Principles:
 * - Interface Segregation: Small, focused interfaces
 * - Single Responsibility: Each type serves one purpose
 */
import { type LanguageModel } from 'ai';
import { SecurityMode } from './nexus-types';
export type AgentStatusLevel = 'active' | 'degraded' | 'error' | 'idle';
export interface AgentStatus {
    id: string;
    name: string;
    status: AgentStatusLevel;
    lastHeartbeat: Date;
    errorCount: number;
    version: string;
    security_mode?: SecurityMode;
}
export interface SubAgent extends AgentStatus {
    parentAgentId: string;
    description: string;
    role: string;
}
export type TaskPriority = 'high' | 'normal' | 'low';
export type TaskStatus = 'pending' | 'running' | 'complete' | 'failed';
export interface TaskQueueItem {
    id: string;
    agentId: string;
    name: string;
    status: TaskStatus;
    priority: TaskPriority;
    createdAt: Date;
    startedAt?: Date;
    completedAt?: Date;
    dependsOn?: string[];
}
export type GuardrailSeverity = 'critical' | 'warning' | 'info';
export interface GuardrailRule {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    violations: number;
    lastViolation?: Date;
    severity: GuardrailSeverity;
    requiresApproval: boolean;
}
export interface GuardrailOverride {
    ruleId: string;
    overriddenBy: string;
    reason: string;
    expiresAt: Date;
}
export interface PerformanceMetric {
    agentId: string;
    latencyMs: number;
    throughput: number;
    errorRate: number;
    costPerExecution: number;
    tokenUsage: number;
    timestamp: Date;
}
export interface PerformanceTrend {
    agentId: string;
    metric: 'latency' | 'throughput' | 'errorRate' | 'cost';
    values: {
        timestamp: Date;
        value: number;
    }[];
    trend: 'improving' | 'degrading' | 'stable';
}
export interface SubAgentPanelConfig {
    agentName: string;
    agentId: string;
    domain: string;
    subAgents: SubAgent[];
    refreshIntervalMs: number;
    enabledTabs: ('overview' | 'tasks' | 'guardrails' | 'performance')[];
}
export type PromptStrategy = 'default' | 'qwen';
export interface SemanticSubAgentConfig {
    name: string;
    purpose: string;
    instructions: string;
    model: LanguageModel;
    tools?: Record<string, any>;
    subAgents?: any[];
    promptStrategy?: PromptStrategy;
}
export interface AgentResponse {
    text: string;
    state?: {
        iterations: number;
        actions: string[];
        terminated?: string;
    };
    error?: string;
}
export declare const QUALITY_SUB_AGENTS: SubAgent[];
export declare const POLICY_SUB_AGENTS: SubAgent[];
export declare function getStatusIndicator(status: AgentStatusLevel): string;
export type WorkflowStatus = 'pending' | 'running' | 'suspended' | 'completed' | 'failed';
export interface WorkflowRun {
    id: string;
    workflowId: string;
    workflowName: string;
    status: WorkflowStatus;
    input: Record<string, unknown>;
    result?: Record<string, unknown>;
    suspendedAt?: Date;
    suspendReason?: string;
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
}
export interface WorkflowStep {
    id: string;
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    startedAt?: Date;
    completedAt?: Date;
    output?: Record<string, unknown>;
    error?: string;
}
export interface AgentTrace {
    id: string;
    agentId: string;
    agentName: string;
    input: string;
    output: string;
    toolCalls: ToolCall[];
    tokenUsage: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    duration: number;
    createdAt: Date;
}
export interface ToolCall {
    id: string;
    toolName: string;
    input: Record<string, unknown>;
    output: Record<string, unknown>;
    duration: number;
    status: 'success' | 'error';
    error?: string;
}
export interface TrustReport {
    aggregateScore: number;
    compliantCount: number;
    nonCompliantCount: number;
    activeRisks: number;
    summary: string;
    topComplianceGaps: Array<{
        area: string;
        gap: string;
    }>;
    agentRecommendation: string;
}
//# sourceMappingURL=types.d.ts.map