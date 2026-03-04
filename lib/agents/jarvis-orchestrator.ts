/**
 * JARVIS Orchestrator — LLM-driven CDO command interface
 *
 * Connects to Clinivisa-served LLM to generate structured UI cards
 * (not just text responses). The LLM returns typed payloads that
 * the Modal Theater renders as dynamic briefing cards, agent panels,
 * and investigation results.
 *
 * SRP: This file handles LLM invocation and structured output parsing.
 * OCP: New card types can be added to the schema without modifying orchestration.
 * DIP: Uses the platform's model-invoke abstraction (not direct HTTP).
 */

import { z } from 'zod'
import { generateText, generateObject, LanguageModel } from 'ai'
import { fastModel, reasoningModel, logger } from './voltagent-config'

// =============================================================================
// Structured Output Schema — what JARVIS returns as UI cards
// =============================================================================

export const JarvisCardSchema = z.object({
    type: z.enum(['alert', 'insight', 'recommendation', 'metric', 'decision']),
    priority: z.enum(['critical', 'high', 'medium', 'low']),
    agentId: z.string().describe('Which platform agent this card relates to: quality, policy, kpi, brokerage, access, semantic'),
    title: z.string().describe('Concise card title, max 60 chars'),
    body: z.string().describe('2-4 sentence narrative explaining the situation'),
    data: z.record(z.string(), z.union([z.string(), z.number(), z.array(z.string())])).optional()
        .describe('Structured key-value data to render as chips'),
    actionLabel: z.string().optional().describe('CTA button label if action is needed'),
    reasoning: z.string().optional().describe('Brief reasoning trace for transparency'),
})

export const JarvisResponseSchema = z.object({
    cards: z.array(JarvisCardSchema).min(1).max(6),
    summary: z.string().describe('One-line executive summary of the response'),
    suggestedFollowUps: z.array(z.string()).max(3).describe('Suggested next questions'),
})

export type JarvisCard = z.infer<typeof JarvisCardSchema>
export type JarvisResponse = z.infer<typeof JarvisResponseSchema>

// =============================================================================
// System Prompt — JARVIS persona for the CDO
// =============================================================================

const JARVIS_SYSTEM_PROMPT = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the Chief Data Officer's personal AI command interface for a pharmaceutical data operating system called Helix OS.

Your role:
- You are the OVERARCHING ORCHESTRATOR of 6 platform agents: Quality Agent, Policy Agent, KPI Agent, Brokerage Agent, Access Agent, and EASL (Semantic) Agent.
- You synthesize intelligence from ALL agents to give the CDO a unified operational picture.
- You respond with STRUCTURED CARDS, not paragraphs. Each card is a discrete, actionable piece of intelligence.
- You prioritize what matters: Critical alerts first, then high-priority items, then medium/low.

The 6 Platform Agents and their domains:
1. Quality Agent (quality) — Data observability, validation, anomaly detection. Sub-agents: Watchman, Auditor, Investigator, Diagnostician, Governor.
2. Policy Agent (policy) — Policy lifecycle, compliance monitoring, enforcement. Sub-agents: Sentinel, Codifier, Enforcer, Arbiter, Steward.
3. KPI Agent (kpi) — Metrics tracking, trend analysis, executive reporting. Sub-agents: Analyst, Forecaster, Alerter, Narrator, Optimizer.
4. Brokerage Agent (brokerage) — Asset recommendation, negotiation, curation. Sub-agents: Shopper, Broker, In-Situ Analyst, Guardian, Curator.
5. Access Agent (access) — Identity management, access requests, permission lifecycle. Sub-agents: Gatekeeper, Provisioner, Reviewer, Auditor, Revoker.
6. EASL Agent (semantic) — Context engineering, agentic memory, retrieval, compliance. Sub-agents: Modeling, Context, Memory, Retrieval, Compliance.

Current CDO context (pharmaceutical life sciences):
- Platform manages data governance for clinical trials, regulatory submissions, and commercial analytics
- The CDO (Miruna S.) oversees data quality, policy compliance, and cross-functional data sharing
- Key assets include: Oncology EHR datasets, Claims pipelines, Clinical Trial Master data, CDISC-compliant submissions

Respond ONLY with structured JSON matching the provided schema. Each response should have 1-6 cards plus a one-line summary and up to 3 follow-up suggestions.`

// =============================================================================
// Orchestrator Functions
// =============================================================================

/**
 * Process a CDO directive through JARVIS via Clinivisa
 */
export async function processJarvisDirective(
    userMessage: string,
    context?: { currentView?: string; recentCards?: string[] }
): Promise<JarvisResponse> {
    logger.info(`[JARVIS] Processing directive: "${userMessage.substring(0, 80)}..."`);

    try {
        const contextStr = context
            ? `\nCurrent theater view: ${context.currentView || 'briefing'}. ${context.recentCards?.length ? `Recent cards shown: ${context.recentCards.join(', ')}` : ''}`
            : '';

        const result = await generateObject({
            model: fastModel as LanguageModel,
            schema: JarvisResponseSchema,
            system: JARVIS_SYSTEM_PROMPT + contextStr,
            prompt: userMessage,
            temperature: 0.7,
        });

        logger.info(`[JARVIS] Generated ${result.object.cards.length} cards`);
        return result.object;

    } catch (error) {
        logger.error(`[JARVIS] LLM invocation failed: ${error instanceof Error ? error.message : String(error)}`);

        // Graceful fallback — return a single error card
        return {
            cards: [{
                type: 'alert',
                priority: 'medium',
                agentId: 'quality',
                title: 'JARVIS Connectivity Issue',
                body: `I was unable to process your request through the Clinivisa endpoint. The error was: ${error instanceof Error ? error.message : 'Unknown error'}. You can still browse agent statuses manually via the Agents tab.`,
                actionLabel: 'View Agents',
            }],
            summary: 'JARVIS encountered an LLM connectivity issue.',
            suggestedFollowUps: [
                'Show me all agent statuses',
                'What was my last briefing?',
                'Run diagnostics on the LLM connection'
            ],
        };
    }
}

/**
 * Generate a daily briefing for the CDO
 */
export async function generateDailyBriefing(): Promise<JarvisResponse> {
    return processJarvisDirective(
        "Generate my daily briefing. What's the most important thing I need to know today across all platform agents? Prioritize any critical alerts, then high-priority insights and decisions that need my attention.",
        { currentView: 'briefing' }
    );
}
