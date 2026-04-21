/**
 * Agent Layer — Taxonomy Index
 *
 * Organizes the 34-file agent directory into a clear conceptual taxonomy.
 * This index provides categorized access to agents, orchestrators, tools,
 * and providers without physically restructuring the existing files.
 *
 * Categories (Finding F7):
 *
 *   CORE        — Base infrastructure: middleware, types, config, model invoke
 *   ORCHESTRATORS — Multi-agent coordinators: Jarvis, Nexus, Evidence, Trust, Protocol
 *   SPECIALISTS  — Single-purpose domain agents: Quality, Access, Reporting, etc.
 *   TOOLS        — Deterministic functions agents can invoke
 *   PROVIDERS    — LLM provider adapters: VoltAgent config, client
 *
 * New code should import from this index rather than reaching directly
 * into individual agent files.
 */

/**
 * Helix OS Agent Layer - Conceptual Taxonomy (Finding F7)
 * Central barrel index for all agent orchestrators, specialists, and sub-agents.
 */

// --- CORE FRAMEWORK ---
export { voltOpsConfig, logger, defaultModel, reasoningModel, fastModel, getModel } from './voltagent-config';
export type { AgentMiddleware, AgentRunContext } from "./agent-middleware";
export { createAgentPipeline, runMiddlewareStage, createRunContext } from "./agent-middleware";
export { invokeModelPrompt } from './model-invoke';

// --- ORCHESTRATORS (Bounded Context Entry Points) ---
export { processJarvisDirective, generateDailyBriefing } from './jarvis/orchestrator';
export { evidencePlatformOrchestrator } from './evidence-orchestrator';
export { vendorPartnershipOrchestrator } from './partnerships/partnership-orchestrator';
export { TeamOrchestrator } from './team/orchestrator';
export { mastraOrchestrator, deepAnalysisOrchestrator } from "./core/deep-analysis-orchestrator";

// --- SPECIALISTS (Domain-specific Sub-agents) ---
export { evidenceLibrarian, protocolAgent, feasibilityAnalyst, medicalWriter, integrityAuditor, evidenceAgents } from './evidence-agents';
export { generateCSRDraft, generateCSRDraftLegacy } from './reporting-agent';
export type { ReportSection, CSRDraft } from './reporting-agent';
export { SchemaDiscoveryService } from './SchemaDiscoveryService';
export { AccessAgentAdapter } from './access-agent';
export type { AccessRequest, AccessDecision } from './access-agent';
export { platformAgents } from './platform-agents';

// --- PROVIDERS & INFRASTRUCTURE ---
export type { AgentBlueprint, NexusPolicy } from './nexus-types';
export { AgentBlueprintSchema, NexusPolicySchema } from './nexus-types';
export { 
  LIBRARIAN_BLUEPRINT, 
  JARVIS_BLUEPRINT, 
  REPORTING_BLUEPRINT, 
  ACCESS_BLUEPRINT, 
  QUALITY_BLUEPRINT,
  KPI_BLUEPRINT,
  TEAM_BLUEPRINT,
  SEARCH_BLUEPRINT,
  INSIGHTS_BLUEPRINT,
  MARKETPLACE_BLUEPRINT
} from './nexus-blueprints';
export type { ComplianceAuditResult } from './model-auditor';
export { SemanticSubAgent, createSemanticSubAgent } from './semantic-agent-base';
