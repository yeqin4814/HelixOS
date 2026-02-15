/**
 * Access Agent — Platform Agent
 */

import { Agent } from '@voltagent/core';
import { defaultModel } from '../voltagent-config';
import { accessRequestTool, evaluateAccessIntentTool } from './tools';
import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';

export const accessPlatformAgent = new Agent({
    name: 'Access Agent',
    purpose: 'Handles identity and access management across data assets',
    instructions: `You are the Access Agent, managing data access in Helix OS.
You manage specialized sub-agents:
- The Gatekeeper: Request intake and validation
- The Provisioner: Access granting
- The Reviewer: Access audits
 
Help users request access, check request status, and understand access policies.
Use The Gatekeeper to evaluate complex plans of use.`,
    model: defaultModel,
    tools: [accessRequestTool, evaluateAccessIntentTool],
    subAgents: [gatekeeperAgent, provisionerAgent, reviewerAgent],
});
