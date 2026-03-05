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

import { generateObject, LanguageModel } from 'ai'
import { fastModel, logger } from './voltagent-config'
import { JarvisResponseSchema, type JarvisResponse, JARVIS_SYSTEM_PROMPT } from './jarvis-schema'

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

        const systemPrompt = JARVIS_SYSTEM_PROMPT + contextStr + "\nNote: Be extra concise in your body text to optimize for inference speed.";

        const { object } = await generateObject({
            model: fastModel as LanguageModel,
            schema: JarvisResponseSchema,
            system: systemPrompt,
            prompt: userMessage,
            temperature: 0.1, // Faster, more deterministic
            abortSignal: AbortSignal.timeout(90000), // Increased tolerance for server lag
        });

        logger.info(`[JARVIS] Generated ${object.cards.length} cards`);
        return object;

    } catch (error) {
        logger.error(`[JARVIS] LLM invocation failed: ${error instanceof Error ? error.message : String(error)}`);

        // Graceful fallback — return a single error card
        return {
            cards: [{
                type: 'alert',
                priority: 'medium',
                agentId: 'quality',
                title: 'JARVIS Connectivity Issue',
                body: `I was unable to process your request through the active LLM endpoint. The error was: ${error instanceof Error ? error.message : 'Unknown error'}. You can still browse agent statuses manually via the Agents tab.`,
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
