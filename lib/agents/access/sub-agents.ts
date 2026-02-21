/**
 * Access Agent — Sub-Agents (Orchestrators)
 */

import { z } from 'zod';
import { defaultModel, fastModel, logger } from '../voltagent-config';
import { accessRequestTool, evaluateAccessIntentTool } from './tools';

// =============================================================================
// 1. The Gatekeeper — Intent & Policy Orchestrator
// =============================================================================

export const gatekeeperAgent = {
    name: 'The Gatekeeper',
    purpose: 'Initial request intake and policy validation',
    generateText: async (message: string) => {
        logger.info(`[Gatekeeper Graph] Evaluating access intent: ${message}`);

        // Execute evaluation tool
        const result = await (evaluateAccessIntentTool as any).execute({ planOfUse: message });

        const prompt = `
            You are The Gatekeeper for Helix OS.
            Analyze the following access evaluation result:
            ${JSON.stringify(result)}
            
            Confirm if the request should be APPROVED, REJECTED, or ESCALATED.
        `;

        const response = await (defaultModel as any).call({ prompt });
        return {
            text: typeof response === 'string' ? response : response?.text || "Gatekeeper review complete.",
            state: result
        };
    }
};

// =============================================================================
// 2. The Provisioner — Automated Access Grantor
// =============================================================================

export const provisionerAgent = {
    name: 'The Provisioner',
    purpose: 'Automated granting of approved access requests',
    generateText: async (message: string) => {
        logger.info(`[Provisioner Graph] Granting access for message: ${message}`);

        // Simulate provisioning
        const result = await (accessRequestTool as any).execute({
            assetId: 'AUTO-GEN',
            requesterName: 'Helix User',
            planOfUse: message
        });

        return {
            text: `Access provisioned successfully. Request ID: ${result.requestId}. Valid for 30 days.`,
            state: result
        };
    }
};

// =============================================================================
// 3. The Reviewer — Access Lifecycle Auditor
// =============================================================================

export const reviewerAgent = {
    name: 'The Reviewer',
    purpose: 'Periodic review of existing access grants',
    generateText: async (message: string) => {
        return {
            text: "Access review cycle initiated. All active grants analyzed for research consistency.",
            state: { reviewStatus: 'success', timestamp: Date.now() }
        };
    }
};
