/**
 * Access Agent — Sub-Agents (Orchestrators)
 */

import { z } from 'zod';
import { defaultModel, fastModel, reasoningModel, logger } from '../voltagent-config';
import { accessRequestTool, evaluateAccessIntentTool } from './tools';
import { createSemanticSubAgent } from '../semantic-agent-base';

// =============================================================================
// 1. The Gatekeeper — Intent & Policy Orchestrator
// =============================================================================

export const gatekeeperAgent = createSemanticSubAgent({
    name: 'The Gatekeeper',
    purpose: 'Initial request intake and policy validation',
    instructions: `You are The Gatekeeper for Helix OS.
Analyze access evaluation results and confirm if the request should be APPROVED, REJECTED, or ESCALATED.`,
    model: reasoningModel,
    tools: { evaluateAccessIntentTool }
});

// =============================================================================
// 2. The Provisioner — Automated Access Grantor
// =============================================================================

export const provisionerAgent = createSemanticSubAgent({
    name: 'The Provisioner',
    purpose: 'Automated granting of approved access requests',
    instructions: `You are The Provisioner for Helix OS.
Automate the granting of approved access requests. Provision access and return the Request ID and Validity.`,
    model: fastModel,
    tools: { accessRequestTool }
});

// =============================================================================
// 3. The Reviewer — Access Lifecycle Auditor
// =============================================================================

export const reviewerAgent = createSemanticSubAgent({
    name: 'The Reviewer',
    purpose: 'Periodic review of existing access grants',
    instructions: `You are The Reviewer for Helix OS.
Initiate access review cycles and analyze all active grants for research consistency.`,
    model: fastModel,
});
