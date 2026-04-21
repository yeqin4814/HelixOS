"use client"

import { SubAgentPanel } from "@/components/features/agents/agents"
import {
    POLICY_SUB_AGENTS,
    TaskQueueItem,
    GuardrailRule,
    PerformanceMetric
} from "@/packages/core/agents/src/types"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

// Mock data for Policy Sub-Agent Panel
const MOCK_TASKS: TaskQueueItem[] = [
    {
        id: "p1",
        agentId: "sentinel",
        name: "Compliance Scan - GDPR Policies",
        status: "running",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 3),
        startedAt: new Date(Date.now() - 1000 * 60 * 1),
    },
    {
        id: "p2",
        agentId: "codifier",
        name: "Translate POL-007 to OPA Rego",
        status: "pending",
        priority: "normal",
        createdAt: new Date(Date.now() - 1000 * 60 * 8),
        dependsOn: ["p1"],
    },
    {
        id: "p3",
        agentId: "enforcer",
        name: "Deploy Updated PII Masking Rules",
        status: "complete",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
        startedAt: new Date(Date.now() - 1000 * 60 * 25),
        completedAt: new Date(Date.now() - 1000 * 60 * 20),
    },
    {
        id: "p4",
        agentId: "steward",
        name: "Archive Retired Policies Q4 2025",
        status: "pending",
        priority: "low",
        createdAt: new Date(Date.now() - 1000 * 60 * 45),
    },
]

const MOCK_GUARDRAILS: GuardrailRule[] = [
    {
        id: "pg1",
        name: "Policy Activation Approval",
        description: "All Active status changes require Data Governance Lead approval",
        enabled: true,
        violations: 0,
        severity: "critical",
        requiresApproval: true,
    },
    {
        id: "pg2",
        name: "Code Translation Review",
        description: "AI-generated OPA rules must be reviewed by Policy Engineer",
        enabled: true,
        violations: 1,
        severity: "warning",
        requiresApproval: true,
        lastViolation: new Date(Date.now() - 1000 * 60 * 60 * 4),
    },
    {
        id: "pg3",
        name: "Enforcement Dry-Run",
        description: "New enforcement rules run in simulation mode for 24 hours",
        enabled: true,
        violations: 0,
        severity: "info",
        requiresApproval: false,
    },
    {
        id: "pg4",
        name: "Cross-Regulatory Conflict Detection",
        description: "Block conflicting requirements between GDPR/HIPAA/SOX",
        enabled: true,
        violations: 0,
        severity: "critical",
        requiresApproval: true,
    },
]

const MOCK_METRICS: PerformanceMetric[] = [
    { agentId: "sentinel", latencyMs: 180, throughput: 300, errorRate: 0.2, costPerExecution: 0.002, tokenUsage: 500, timestamp: new Date() },
    { agentId: "codifier", latencyMs: 1500, throughput: 20, errorRate: 2.5, costPerExecution: 0.08, tokenUsage: 4000, timestamp: new Date() },
    { agentId: "enforcer", latencyMs: 250, throughput: 150, errorRate: 0.1, costPerExecution: 0.003, tokenUsage: 0, timestamp: new Date() },
    { agentId: "arbiter", latencyMs: 2000, throughput: 8, errorRate: 1.0, costPerExecution: 0.12, tokenUsage: 6000, timestamp: new Date() },
    { agentId: "steward", latencyMs: 400, throughput: 80, errorRate: 0.3, costPerExecution: 0.01, tokenUsage: 800, timestamp: new Date() },
]

export default function PolicyAgentsPage() {
    return (
        <div className="px-8 py-6 space-y-6 animate-in fade-in duration-700">
            {/* Back Navigation */}
            <Link
                href="/policies"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Policy Repository
            </Link>

            {/* Sub-Agent Panel - Full Width */}
            <SubAgentPanel
                agentName="Policy Agent"
                agentId="policy-agent"
                domain="Governance"
                subAgents={POLICY_SUB_AGENTS}
                tasks={MOCK_TASKS}
                guardrails={MOCK_GUARDRAILS}
                metrics={MOCK_METRICS}
            />
        </div>
    )
}
