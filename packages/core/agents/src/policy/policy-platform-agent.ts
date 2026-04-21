/**
 * Policy Agent — Platform Agent
 */

import { Agent } from '@voltagent/core';
import { defaultModel } from '../voltagent-config';
import { policySearchTool, policyComplianceTool } from './tools';

import { policyPlatformOrchestrator } from './policy-orchestrator';

export const policyPlatformAgent = policyPlatformOrchestrator as any;
