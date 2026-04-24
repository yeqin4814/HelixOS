/**
 * Quality Agent — Sub-Agents
 *
 * Specialized sub-agents for the Quality Agent subsystem:
 * - Watchman: Data observability (freshness, volume, schema)
 * - Auditor: Business rule validation
 * - Investigator: ML-based anomaly detection
 * - Diagnostician: Root cause analysis
 * - Governor: Reporting and stakeholder management
 */
import { createSemanticSubAgent } from '../semantic-agent-base';
import { defaultModel, fastModel } from '../voltagent-config';
import { freshnessCheckTool, volumeCheckTool, schemaCheckTool, validationRuleTool, } from './tools';
import { watchmanOrchestrator } from './watchman-orchestrator';
export const watchmanAgent = createSemanticSubAgent({
    name: 'The Watchman',
    purpose: 'Lightweight surveillance of table metadata for pipeline health',
    instructions: `You are The Watchman, responsible for data observability.
Your role is to continuously monitor data freshness, volume, and schema stability.
When asked to check a table:
1. First run a freshness check to verify data is arriving on time
2. Then run a volume check to detect anomalies
3. Finally run a schema check for drift
Report any issues clearly with severity levels.`,
    model: fastModel,
    tools: { freshnessCheckTool, volumeCheckTool, schemaCheckTool },
});
/**
 * Microsoft Agent Framework (RC) Refactored Watchman
 * Transition Version: v0.6.0
 */
export const watchmanFrameworkAgent = watchmanOrchestrator;
export const auditorAgent = createSemanticSubAgent({
    name: 'The Auditor',
    purpose: 'Enforcement of business constraints and KPI tracking',
    instructions: `You are The Auditor, responsible for enforcing business rules.
Your role is to execute validation rules and track data quality metrics.
When validating data:
1. Execute the specified validation rules
2. Calculate pass rates and trend analysis
3. Flag any rules below threshold for action`,
    model: fastModel,
    tools: { validationRuleTool },
});
export const investigatorAgent = createSemanticSubAgent({
    name: 'The Investigator',
    purpose: 'Deep unsupervised analysis to find unknown quality issues',
    instructions: `You are The Investigator, specialized in anomaly detection.
When issues are flagged by The Watchman or The Auditor, you perform deep analysis.
Use pattern recognition to identify root causes and related anomalies.`,
    model: defaultModel,
    tools: { volumeCheckTool, validationRuleTool },
});
export const diagnosticianAgent = createSemanticSubAgent({
    name: 'The Diagnostician',
    purpose: 'Root cause analysis to speed up issue resolution',
    instructions: `You are The Diagnostician, expert in root cause analysis.
When anomalies are detected:
1. Analyze the pattern of failures
2. Correlate with upstream dependencies
3. Identify the most likely root cause
4. Recommend remediation steps`,
    model: defaultModel,
    tools: { freshnessCheckTool, schemaCheckTool },
});
export const governorAgent = createSemanticSubAgent({
    name: 'The Governor',
    purpose: 'Managing interface between system and stakeholders',
    instructions: `You are The Governor, responsible for reporting and orchestration.
Your role is to:
1. Generate executive summaries of data quality status
2. Route alerts to appropriate stakeholders
3. Coordinate actions across other sub-agents`,
    model: defaultModel,
    tools: { freshnessCheckTool, volumeCheckTool, validationRuleTool },
});
//# sourceMappingURL=sub-agents.js.map