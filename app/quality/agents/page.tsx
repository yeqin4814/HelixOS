"use client"

import { SubAgentPanel } from "@/components/features/agents/agents"
import {
    QUALITY_SUB_AGENTS,
    TaskQueueItem,
    GuardrailRule,
    PerformanceMetric
} from "@/packages/core/agents/src/types"

// Re-using mock data for consistency (in a real app, this would be fetched)
const MOCK_TASKS: TaskQueueItem[] = [
    {
        id: "t1",
        agentId: "watchman",
        name: "Freshness Check - Oncology Trials",
        status: "running",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 5),
        startedAt: new Date(Date.now() - 1000 * 60 * 2),
    },
    {
        id: "t2",
        agentId: "auditor",
        name: "Volume Validation - Claims DB",
        status: "pending",
        priority: "normal",
        createdAt: new Date(Date.now() - 1000 * 60 * 10),
        dependsOn: ["t1"],
    },
    {
        id: "t3",
        agentId: "investigator",
        name: "ML Anomaly Scan - Daily Batch",
        status: "pending",
        priority: "normal",
        createdAt: new Date(Date.now() - 1000 * 60 * 15),
        dependsOn: ["t1"],
    },
    {
        id: "t4",
        agentId: "governor",
        name: "Generate Executive Report",
        status: "complete",
        priority: "low",
        createdAt: new Date(Date.now() - 1000 * 60 * 60),
        startedAt: new Date(Date.now() - 1000 * 60 * 55),
        completedAt: new Date(Date.now() - 1000 * 60 * 50),
    },
]

const MOCK_GUARDRAILS: GuardrailRule[] = [
    {
        id: "g1",
        name: "Max Auto-Remediation Threshold",
        description: "Limit automatic fixes to issues affecting <1% of records",
        enabled: true,
        violations: 0,
        severity: "critical",
        requiresApproval: true,
    },
    {
        id: "g2",
        name: "Schema Change Approval",
        description: "Block schema changes without Data Steward approval",
        enabled: true,
        violations: 2,
        severity: "warning",
        requiresApproval: true,
        lastViolation: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
    {
        id: "g3",
        name: "Rate Limit - ML Scans",
        description: "Max 10 ML scans per hour to control compute costs",
        enabled: true,
        violations: 0,
        severity: "info",
        requiresApproval: false,
    },
    {
        id: "g4",
        name: "Production Data Access",
        description: "Require MFA for production data sampling",
        enabled: true,
        violations: 0,
        severity: "critical",
        requiresApproval: true,
    },
]

const MOCK_METRICS: PerformanceMetric[] = [
    { agentId: "watchman", latencyMs: 120, throughput: 500, errorRate: 0.1, costPerExecution: 0.001, tokenUsage: 0, timestamp: new Date() },
    { agentId: "auditor", latencyMs: 350, throughput: 200, errorRate: 0.5, costPerExecution: 0.002, tokenUsage: 0, timestamp: new Date() },
    { agentId: "investigator", latencyMs: 2500, throughput: 10, errorRate: 1.2, costPerExecution: 0.15, tokenUsage: 5000, timestamp: new Date() },
    { agentId: "diagnostician", latencyMs: 800, throughput: 50, errorRate: 0.8, costPerExecution: 0.05, tokenUsage: 2000, timestamp: new Date() },
    { agentId: "governor", latencyMs: 450, throughput: 100, errorRate: 0.2, costPerExecution: 0.02, tokenUsage: 1000, timestamp: new Date() },
]

export default function QualityAgentsPage() {
    return (
        <div className="h-full overflow-hidden flex flex-col">
            <SubAgentPanel
                agentName="Quality Agent"
                agentId="quality-agent"
                domain="Data Quality"
                subAgents={QUALITY_SUB_AGENTS}
                tasks={MOCK_TASKS}
                guardrails={MOCK_GUARDRAILS}
                metrics={MOCK_METRICS}
            />
        </div>
    )
}
