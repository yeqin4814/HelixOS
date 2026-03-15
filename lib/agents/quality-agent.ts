import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { generateText, tool, ModelMessage as CoreMessage } from "ai"
import { z } from "zod"
import { provider, defaultModel } from "./voltagent-config"
import { auditService } from "./semantic/audit-service"

// Agent State
export type QualityAgentState = {
    messages: CoreMessage[]
    status: "idle" | "working" | "awaiting_input"
}

// Tool Definitions/Mock Data Return Types
export type ProcessGap = {
    id: string
    name: string
    description: string
    severity: "Critical" | "High" | "Medium" | "Low"
    impact: string
}

export type QualityKPIs = {
    avgScore: number
    criticalIssuesCount: number
    rulesMonitored: number
    assetsCovered: number
}

// --- Mock Data Sources (In a real app, these would be DB calls) ---

const MOCK_PROCESS_GAPS: ProcessGap[] = [
    { id: "PG-1", name: "Manual Schema Review", description: "Schema changes require manual email approval, causing 2-day delay.", severity: "High", impact: "Slows down agile iteration." },
    { id: "PG-2", name: "Unmonitored Ingestion", description: "3rd party vendor data ingestion lacks automated validation.", severity: "Critical", impact: "Bad data enters lake silently." }, // Fixed severity type
]

const MOCK_KPIS: QualityKPIs = {
    avgScore: 92.4,
    criticalIssuesCount: 3,
    rulesMonitored: 142,
    assetsCovered: 89
}

const MOCK_CRITICAL_ISSUES = [
    { id: "CI-001", description: "Missing Data dimension during data ingestion", criticality: "Critical", addressedBy: "Oct 25, 2024", owner: "Vendor (Acme Corp)", impact: "Downstream oncology analytics blocked" },
    { id: "CI-002", description: "Failed business check for intended use case", criticality: "High", addressedBy: "Oct 28, 2024", owner: "Data Steward", impact: "Commercial dashboard reporting inaccurate figures" },
    { id: "CI-003", description: "Significant loss of quality in data product", criticality: "Medium", addressedBy: "Nov 01, 2024", owner: "Engineering Team", impact: "Reduced confidence in ML model predictions" }
]

// --- Tools ---

export const qualityTools = {
    getQualityKPIs: tool({
        description: "Get the current top-level Quality KPIs (score, issues count, etc).",
        inputSchema: z.object({}),
        execute: async () => MOCK_KPIS,
    }),
    getTopIssues: tool({
        description: "Get the list of current Critical Quality Issues.",
        inputSchema: z.object({}),
        execute: async () => MOCK_CRITICAL_ISSUES,
    }),
    getProcessGaps: tool({
        description: "Identify current gaps in data quality processes.",
        inputSchema: z.object({}),
        execute: async () => MOCK_PROCESS_GAPS,
    }),
    triggerQualityCheck: tool({
        description: "Trigger a specific quality check or rule run.",
        inputSchema: z.object({
            ruleName: z.string().describe("The name or ID of the rule to run"),
            assetId: z.string().optional().describe("Target asset ID")
        }),
        execute: async ({ ruleName }) => {
            // Log the action
            await auditService.logAction({
                requestorId: 'quality-agent',
                action: 'TRIGGER_RULE',
                decisions: [`Rule: ${ruleName}`],
                timing: 10
            });
            return { success: true, message: `Triggered quality check '${ruleName}'. Results will appear in the dashboard shortly.` }
        },
    }),
    getMonitoringStatus: tool({
        description: "Get status of sub-agent monitoring tasks.",
        inputSchema: z.object({}),
        execute: async () => {
            return [
                { agent: "Watchman", status: "Active", lastCheck: "2 mins ago" },
                { agent: "Auditor", status: "Idle", lastCheck: "1 hour ago" },
                { agent: "Investigator", status: "Working", task: "Anomaly Scan" }
            ]
        }
    })
}

// --- Agent Logic ---

export async function generateQualityResponse(messages: CoreMessage[]) {
    try {
        const result = await generateText({
            model: defaultModel,
            messages: messages,
            tools: qualityTools,

            system: `You are the Active Quality Agent for Helix OS.
            Your role is to examine data quality, surface issues, and help the user resolve them.
            
            Capabilities:
            - You can show high-level KPIs.
            - You can list critical issues.
            - You can identify process gaps.
            - You can trigger new checks.
            - You can check on your sub-agents (Watchman, Auditor, etc).
            
            Style:
            - Be concise and professional.
            - When showing lists (issues, gaps), strictly format them as clear bullet points or use the tool output directly if the UI handles it.
            - If you trigger an action, confirm it clearly.
            `,
        })

        return {
            text: result.text,
            toolCalls: result.toolCalls,
            toolResults: result.toolResults
        }
    } catch (error) {
        console.error("Quality Agent Error:", error)
        return { text: "I encountered an error connecting to the Quality Engine." }
    }
}
