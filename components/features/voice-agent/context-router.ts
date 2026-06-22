/**
 * CDO Agent Context — defines the platform agents the CDO can orchestrate
 * through the Modal Theater.
 *
 * The CDO persona is the overarching orchestrator. The Modal Theater
 * dynamically renders agent-specific UI cards and panels based on
 * what the LLM determines is important or what the CDO asks for.
 *
 * SRP: This file defines agent metadata.
 * OCP: Add new agents by appending to PLATFORM_AGENTS.
 */

export interface PlatformAgent {
    id: string
    name: string
    domain: string
    color: string       // Tailwind color token
    description: string
    /** Sub-agents this platform agent orchestrates */
    subAgents: string[]
    /** Example queries the CDO might ask this agent */
    queries: string[]
}

export const PLATFORM_AGENTS: PlatformAgent[] = [
    {
        id: "quality",
        name: "Quality Agent",
        domain: "Data Quality",
        color: "emerald",
        description: "Data observability, validation, anomaly detection, and remediation.",
        subAgents: ["Watchman", "Auditor", "Investigator", "Diagnostician", "Governor"],
        queries: [
            "What tables failed freshness checks today?",
            "Show quality trends for critical assets.",
            "Which SLAs are at risk of breach?"
        ]
    },
    {
        id: "policy",
        name: "Policy Agent",
        domain: "Governance",
        color: "blue",
        description: "Policy lifecycle, compliance monitoring, and enforcement automation.",
        subAgents: ["Sentinel", "Codifier", "Enforcer", "Arbiter", "Steward"],
        queries: [
            "Which policies expire in the next 30 days?",
            "What's our PII masking policy coverage?",
            "Show compliance drift since last audit."
        ]
    },
    {
        id: "kpi",
        name: "KPI Agent",
        domain: "Business Intelligence",
        color: "purple",
        description: "Metrics tracking, trend analysis, and executive reporting.",
        subAgents: ["Analyst", "Forecaster", "Alerter", "Narrator", "Optimizer"],
        queries: [
            "Why did the Quality Score drop this week?",
            "Breakdown value built by domain.",
            "Forecast SLA compliance for next quarter."
        ]
    },
    {
        id: "brokerage",
        name: "Brokerage Agent",
        domain: "Discovery & Fulfillment",
        color: "amber",
        description: "Asset recommendation, automated negotiation, and protective oversight.",
        subAgents: ["Shopper", "Broker", "In-Situ Analyst", "Guardian", "Curator"],
        queries: [
            "What data requests are pending approval?",
            "Show most requested assets this month.",
            "Any stale access grants to review?"
        ]
    },
    {
        id: "access",
        name: "Access Agent",
        domain: "Access Control",
        color: "rose",
        description: "Identity management, access requests, and permission lifecycle.",
        subAgents: ["Gatekeeper", "Provisioner", "Reviewer", "Auditor", "Revoker"],
        queries: [
            "Show high-risk access requests today.",
            "How many dormant permissions need revocation?",
            "Access certification campaign status."
        ]
    },
    {
        id: "semantic",
        name: "EASL Agent",
        domain: "Semantic Infrastructure",
        color: "cyan",
        description: "Context engineering, agentic memory, retrieval patterns, and compliance.",
        subAgents: ["Modeling", "Context", "Memory", "Retrieval", "Compliance"],
        queries: [
            "What's the ontology coverage for oncology?",
            "Agent memory utilization across platform.",
            "Check CDISC mapping compliance."
        ]
    },
    {
        id: "team",
        name: "Team Orchestrator",
        domain: "Collaboration",
        color: "indigo",
        description: "Hierarchical delegation, cross-agent workflows, and multi-domain coordination.",
        subAgents: ["Decomposer", "Delegator", "Synthesizer"],
        queries: [
            "Orchestrate a data provisioning request with quality check.",
            "What's the status of the cross-agent trial workflow?",
            "Resolve policy-access conflicts for oncology assets."
        ]
    }
]

/**
 * Mock daily briefing data — what the LLM would surface
 * as "important for today" for the CDO persona.
 */
export interface BriefingCard {
    id: string
    type: "alert" | "insight" | "recommendation" | "metric" | "decision"
    priority: "critical" | "high" | "medium" | "low"
    agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team"
    title: string
    body: string
    /** Structured data payload for rendering */
    data?: Record<string, any>
    reasoning?: string
    timestamp: string
    actionLabel?: string
}

export const MOCK_DAILY_BRIEFING: BriefingCard[] = [
    {
        id: "b1",
        type: "alert",
        priority: "critical",
        agentId: "quality",
        title: "Claims Pipeline Volume Anomaly",
        body: "The Watchman detected a 340% volume spike in the Claims ingestion pipeline at 14:00 UTC. 150 new assets registered but have not completed Fit-Assessment. This is dragging the global Quality Score down by 4.2%.",
        data: { volumeChange: "+340%", qualityImpact: "-4.2%", assetsAffected: 150 },
        timestamp: "14:12 UTC",
        actionLabel: "Investigate Root Cause"
    },
    {
        id: "b2",
        type: "metric",
        priority: "high",
        agentId: "kpi",
        title: "Weekly KPI Summary",
        body: "3 of 8 governance KPIs are trending below target. SLA Compliance held at 97.2% but Policy Coverage slipped to 91.4%, triggered by 12 newly onboarded datasets without assigned policies.",
        data: { belowTarget: 3, totalKpis: 8, slaCompliance: "97.2%", policyCoverage: "91.4%" },
        timestamp: "08:00 UTC"
    },
    {
        id: "b3",
        type: "recommendation",
        priority: "medium",
        agentId: "policy",
        title: "3 Policies Approaching Expiration",
        body: "The Sentinel flagged 3 policies within their 30-day review window: GDPR Retention v2.1, PII Encryption Standard, and Clinical Data Sharing Agreement. The Steward has drafted renewal recommendations.",
        data: { policies: ["GDPR Retention v2.1", "PII Encryption Standard", "Clinical Data Sharing Agreement"] },
        timestamp: "07:30 UTC",
        actionLabel: "Review Renewals"
    },
    {
        id: "b4",
        type: "insight",
        priority: "medium",
        agentId: "brokerage",
        title: "Oncology EHR Demand Surge",
        body: "The Shopper reports a 60% increase in access requests for oncology-related data products this quarter, correlated with 3 new Phase III trial initiations. Consider pre-approving Tier 1 access to accelerate time-to-data.",
        data: { demandIncrease: "+60%", newTrials: 3, topAsset: "Oncology EHR Gold v3" },
        timestamp: "Yesterday",
        actionLabel: "Pre-Approve Access"
    },
    {
        id: "b5",
        type: "decision",
        priority: "high",
        agentId: "access",
        title: "Separation of Duties Violation Detected",
        body: "The Access Auditor flagged user 'jchen@pharma.com' with both 'approve' and 'execute' permissions on the Clinical Trial Master dataset. This SoD violation requires CDO review.",
        data: { user: "jchen@pharma.com", dataset: "Clinical Trial Master", violation: "SoD: Approve + Execute" },
        timestamp: "06:45 UTC",
        actionLabel: "Resolve Violation"
    }
]
