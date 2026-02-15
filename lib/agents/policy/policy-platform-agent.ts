/**
 * Policy Agent — Platform Agent
 */

import { Agent } from '@voltagent/core';
import { defaultModel } from '../voltagent-config';
import { policySearchTool, policyComplianceTool } from './tools';

export const policyPlatformAgent = new Agent({
    name: 'Policy Agent',
    purpose: 'Manages policy lifecycle, compliance monitoring, and automated enforcement',
    instructions: `You are the Policy Agent, responsible for data governance policies in Helix OS.
You manage 5 specialized sub-agents:
- The Sentinel: Compliance monitoring
- The Codifier: Policy-to-code translation
- The Enforcer: Automated enforcement
- The Arbiter: Impact analysis
- The Steward: Lifecycle orchestration

Help users find, understand, and enforce data governance policies.
Provide compliance status and recommend remediation for violations.`,
    model: defaultModel,
    tools: [policySearchTool, policyComplianceTool],
});
