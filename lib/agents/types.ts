/**
 * Agent Domain Types
 * 
 * SOLID Principles:
 * - Interface Segregation: Small, focused interfaces
 * - Single Responsibility: Each type serves one purpose
 */

import { type LanguageModel } from 'ai';
import { SecurityMode } from './nexus-types';

// ============================================================================
// Core Agent Status Types
// ============================================================================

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

// ============================================================================
// Task Queue Types
// ============================================================================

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
    dependsOn?: string[]; // IDs of tasks this depends on
}

// ============================================================================
// Guardrail Types
// ============================================================================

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

// ============================================================================
// Performance Metrics Types
// ============================================================================

export interface PerformanceMetric {
    agentId: string;
    latencyMs: number;
    throughput: number; // tasks per hour
    errorRate: number; // percentage 0-100
    costPerExecution: number; // USD
    tokenUsage: number;
    timestamp: Date;
}

export interface PerformanceTrend {
    agentId: string;
    metric: 'latency' | 'throughput' | 'errorRate' | 'cost';
    values: { timestamp: Date; value: number }[];
    trend: 'improving' | 'degrading' | 'stable';
}

// ============================================================================
// Panel Configuration Types
// ============================================================================

export interface SubAgentPanelConfig {
    agentName: string;
    agentId: string;
    domain: string;
    subAgents: SubAgent[];
    refreshIntervalMs: number;
    enabledTabs: ('overview' | 'tasks' | 'guardrails' | 'performance')[];
}

// ============================================================================
// Semantic Sub-Agent Config
// ============================================================================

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

// ============================================================================
// Mock Data Generators (for development)
// ============================================================================

export const QUALITY_SUB_AGENTS: SubAgent[] = [
    {
        id: 'watchman',
        parentAgentId: 'quality-agent',
        name: 'The Watchman',
        role: 'Data Observability',
        description: 'Lightweight surveillance of table metadata for pipeline health',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.2.0',
        security_mode: SecurityMode.FAST_DISCOVERY,
    },
    {
        id: 'auditor',
        parentAgentId: 'quality-agent',
        name: 'The Auditor',
        role: 'Rules & Metrics',
        description: 'Enforcement of business constraints and KPI tracking',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.1.0',
        security_mode: SecurityMode.BALANCED,
    },
    {
        id: 'investigator',
        parentAgentId: 'quality-agent',
        name: 'The Investigator',
        role: 'ML & Anomaly Detection',
        description: 'Deep unsupervised analysis for unknown quality issues',
        status: 'idle',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '2.0.0',
    },
    {
        id: 'diagnostician',
        parentAgentId: 'quality-agent',
        name: 'The Diagnostician',
        role: 'Root Cause Analysis',
        description: 'Contextualizing issues to speed up resolution',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.5',
    },
    {
        id: 'governor',
        parentAgentId: 'quality-agent',
        name: 'The Governor',
        role: 'Reporting & Orchestration',
        description: 'Managing interface between system and humans/tools',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.3.0',
        security_mode: SecurityMode.ULTRA_SECURE,
    },
];

export const POLICY_SUB_AGENTS: SubAgent[] = [
    {
        id: 'sentinel',
        parentAgentId: 'policy-agent',
        name: 'The Sentinel',
        role: 'Compliance Monitoring',
        description: 'Continuous surveillance of policy compliance',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.1',
        security_mode: SecurityMode.ULTRA_SECURE,
    },
    {
        id: 'codifier',
        parentAgentId: 'policy-agent',
        name: 'The Codifier',
        role: 'Policy-to-Code Translation',
        description: 'Translating natural language policies to executable rules',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.1.0',
    },
    {
        id: 'enforcer',
        parentAgentId: 'policy-agent',
        name: 'The Enforcer',
        role: 'Automated Enforcement',
        description: 'Real-time policy enforcement and violation response',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.1',
    },
    {
        id: 'arbiter',
        parentAgentId: 'policy-agent',
        name: 'The Arbiter',
        role: 'Impact Analysis',
        description: 'Analyzing policy changes and downstream effects',
        status: 'idle',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '0.9.0',
    },
    {
        id: 'steward',
        parentAgentId: 'policy-agent',
        name: 'The Steward',
        role: 'Lifecycle Orchestration',
        description: 'Managing policy lifecycle from drafting to retirement',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.2.0',
    },
];

// Helper to generate status emoji
export function getStatusIndicator(status: AgentStatusLevel): string {
    const indicators: Record<AgentStatusLevel, string> = {
        active: '🟢',
        degraded: '🟡',
        error: '🔴',
        idle: '⚪',
    };
    return indicators[status];
}

// ============================================================================
// VoltAgent Workflow Types
// ============================================================================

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

// ============================================================================
// VoltAgent Execution Trace Types
// ============================================================================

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
    duration: number; // milliseconds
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

// ============================================================================
// Trust Report Types
// ============================================================================

export interface TrustReport {
    aggregateScore: number;
    compliantCount: number;
    nonCompliantCount: number;
    activeRisks: number;
    summary: string;
    topComplianceGaps: Array<{ area: string; gap: string }>;
    agentRecommendation: string;
}

