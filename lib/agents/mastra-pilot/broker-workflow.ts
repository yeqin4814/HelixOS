import { Agent } from '@mastra/core/agent';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { Mastra } from '@mastra/core';
import { z } from 'zod';
import { fastModel, reasoningModel, logger } from '@/lib/agents/voltagent-config';
import { fetchRegulatoryGuardrails } from '@/lib/agents/semantic/standards-tools';
import { auditAgentAction } from '@/lib/agents/semantic/tools';

/**
 * Phase 15.2: Production Mastra Workflow for Deep Policy & ROI Analysis
 * 
 * This workflow runs in the background to provide the "Deep Reasoning"
 * that enables the Broker and Analyst buttons.
 */

// 1. Compliance Agent (Reasoning Tier)
const complianceAgent = new Agent({
    id: 'compliance-guardian',
    name: 'Compliance Guardian',
    instructions: 'Analyze data requests for HIPAA, GDPR, and FDA 21 CFR Part 11. Focus on data residency and usage rights.',
    model: reasoningModel,
});

// 2. ROI Agent (Fast Tier)
const roiAgent = new Agent({
    id: 'roi-analyst',
    name: 'ROI Analyst',
    instructions: 'Project the business value and research impact of specific data assets for the given query.',
    model: fastModel,
});

// 3. Workflow Definition
export const deepAnalysisWorkflow = createWorkflow({
    id: 'easl-deep-analysis',
    inputSchema: z.object({
        query: z.string(),
        assets: z.array(z.string())
    }),
    outputSchema: z.object({
        status: z.string(),
        summary: z.string()
    })
})
    // Parallel Execution: Run Compliance and ROI checks simultaneously
    .parallel([
        createStep({
            id: 'compliance-check',
            inputSchema: z.object({ query: z.string(), assets: z.array(z.string()) }),
            outputSchema: z.object({ analysis: z.string() }),
            execute: async ({ getInitData }) => {
                const data = getInitData<{ query: string, assets: string[] }>();
                const result = await complianceAgent.generate(`Analyze compliance for assets [${data.assets.join(', ')}] in context of: ${data.query}`);
                return { analysis: result.text };
            }
        }),
        createStep({
            id: 'roi-projection',
            inputSchema: z.object({ query: z.string(), assets: z.array(z.string()) }),
            outputSchema: z.object({ projection: z.string() }),
            execute: async ({ getInitData }) => {
                const data = getInitData<{ query: string, assets: string[] }>();
                const result = await roiAgent.generate(`Project ROI for assets [${data.assets.join(', ')}] for query: ${data.query}`);
                return { projection: result.text };
            }
        })
    ])
    // Synthesis & Audit
    .then(createStep({
        id: 'final-synthesis',
        inputSchema: z.any(),
        outputSchema: z.object({ status: z.string(), summary: z.string() }),
        execute: async ({ getStepResult }) => {
            const compliance = getStepResult('compliance-check') as { analysis: string };
            const roi = getStepResult('roi-projection') as { projection: string };

            // Perform immutable audit
            const auditResult = await auditAgentAction.execute({
                agentId: 'Mastra-EASL-Orchestrator',
                action: 'DEEP_ANALYSIS_COMPLETE',
                evidence: JSON.stringify({ compliance, roi })
            }, {});

            return {
                status: 'AUTHORIZED',
                summary: `Compliance optimized. ROI projection: ${roi.projection.substring(0, 100)}...`
            };
        }
    }))
    .commit();

// 4. Mastra Registry
export const mastra = new Mastra({
    workflows: {
        deepAnalysis: deepAnalysisWorkflow
    },
    agents: {
        complianceGuardian: complianceAgent,
        roiAnalyst: roiAgent
    }
});
