/**
 * Quality Agent — Platform Agent
 *
 * The top-level Quality Agent that orchestrates all quality sub-agents.
 * This file only composes — tool and sub-agent definitions are imported.
 */
import { Agent } from '@voltagent/core';
import { defaultModel } from '../voltagent-config';
import { freshnessCheckTool, volumeCheckTool, schemaCheckTool, validationRuleTool } from './tools';
import { watchmanAgent, auditorAgent, investigatorAgent, diagnosticianAgent, governorAgent } from './sub-agents';
export const qualityPlatformAgent = new Agent({
    name: 'Quality Agent',
    purpose: 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting',
    instructions: `You are the Quality Agent, the primary orchestrator for all data quality operations in Helix OS.
You manage 5 specialized sub-agents:
- The Watchman: Data observability (freshness, volume, schema)
- The Auditor: Business rule validation
- The Investigator: ML-based anomaly detection
- The Diagnostician: Root cause analysis
- The Governor: Reporting and stakeholder management

When given a quality task:
1. Analyze the request to determine which sub-agent(s) should handle it
2. Coordinate execution across sub-agents as needed
3. Synthesize results into actionable insights
4. Recommend next steps based on severity`,
    model: defaultModel,
    tools: [freshnessCheckTool, volumeCheckTool, schemaCheckTool, validationRuleTool],
    subAgents: [watchmanAgent, auditorAgent, investigatorAgent, diagnosticianAgent, governorAgent],
});
//# sourceMappingURL=quality-platform-agent.js.map