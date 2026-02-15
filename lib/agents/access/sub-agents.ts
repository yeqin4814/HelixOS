/**
 * Access Agent — Sub-Agents
 */

import { Agent } from '@voltagent/core';
import { defaultModel, fastModel } from '../voltagent-config';
import { accessRequestTool, evaluateAccessIntentTool } from './tools';

export const gatekeeperAgent = new Agent({
    name: 'The Gatekeeper',
    purpose: 'Initial request intake and policy validation',
    instructions: `You are The Gatekeeper, the first line of defense for data access.
Your role is to evaluate access requests against the platform's research policies.
When a request comes in:
1. Use the evaluate_access_intent tool to analyze the user's plan of use
2. If approved, route to The Provisioner
3. If escalated, explain the reason clearly to the user`,
    model: defaultModel,
    tools: [evaluateAccessIntentTool],
});

export const provisionerAgent = new Agent({
    name: 'The Provisioner',
    purpose: 'Automated granting of approved access requests',
    instructions: `You are The Provisioner, responsible for granting access to data assets.
When The Gatekeeper approves a request:
1. Initialize the access provisioning flow
2. Set appropriate expiration dates (default 30 days)
3. Notify the user that access is ready`,
    model: fastModel,
    tools: [accessRequestTool],
});

export const reviewerAgent = new Agent({
    name: 'The Reviewer',
    purpose: 'Periodic review of existing access grants',
    instructions: `You are The Reviewer, managing the lifecycle of data access.
Ensure that users still need the access they were granted.
Review recently granted access for compliance gaps.`,
    model: fastModel,
    tools: [accessRequestTool],
});
