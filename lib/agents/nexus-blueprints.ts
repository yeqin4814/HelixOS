import { nexus, AgentBlueprint } from './nexus-provider';
import { evidenceLibrarian } from './evidence-agents';
import { evidencePlatformOrchestrator } from './evidence-orchestrator';
import { accessPlatformOrchestrator } from './access/access-orchestrator';
import { generateQualityResponse } from './quality-agent';
import { kpiPlatformOrchestrator } from './kpi/kpi-orchestrator';
import { processJarvisDirective } from './jarvis-orchestrator';
import { generateCSRDraftLegacy } from './reporting-agent';
import { teamOrchestrator } from './team-orchestrator';
import { searchPlatformOrchestrator } from './search/search-orchestrator';
import { insightsPlatformOrchestrator } from './insights/insights-orchestrator';
import { marketplacePlatformOrchestrator } from './marketplace/marketplace-orchestrator';
import { registryPlatformOrchestrator } from './registry/registry-orchestrator';
import { generateTrustReport } from './trust-broker';
import { SecurityMode } from './nexus-types';

/**
 * Enterprise Blueprint: The Evidence Librarian (Hardened v2)
 */
export const LIBRARIAN_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Librarian-v2-Enterprise',
    version: '2.1.0',
    metadata: { domain: 'Scientific & Evidence', reliability_tier: 'Gold' },
    policy: {
        egress_whitelist: ['*.google.com', 'athena.clinivisa.com', 'ncbi.nlm.nih.gov'],
        max_tokens: 8000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: { ...evidenceLibrarian }
};

/**
 * Enterprise Blueprint: JARVIS Command Center (Hardened Graph)
 */
export const JARVIS_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Jarvis-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Command & Control', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['*'], // JARVIS needs full access to orchestrate
        max_tokens: 15000,
        allow_file_system: true,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.ULTRA_SECURE,
    },
    agent_config: {
        name: 'JARVIS',
        generateText: async (p: string) => {
            const res = await processJarvisDirective(p);
            return { text: res.summary, data: res };
        }
    }
};

/**
 * Enterprise Blueprint: CSR Reporting Agent (Hardened Graph)
 */
export const REPORTING_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Reporting-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Regulatory & Commercial', reliability_tier: 'Gold' },
    policy: {
        egress_whitelist: ['regulatory.clinivisa.com'],
        max_tokens: 12000,
        allow_file_system: true,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.ULTRA_SECURE,
    },
    agent_config: {
        name: 'Reporting Agent',
        generateText: async (p: string) => {
            const res = await generateCSRDraftLegacy('STUDY-001', 'Target Study', {});
            return { text: res.abstract, data: res };
        }
    }
};

/**
 * Enterprise Blueprint: Access Control (Hardened Graph)
 */
export const ACCESS_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Access-v2-Enterprise',
    version: '2.0.1',
    metadata: { domain: 'Identity & Security', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['auth.helix.os', 'active-directory.corp'],
        max_tokens: 4000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.ULTRA_SECURE,
    },
    agent_config: { ...accessPlatformOrchestrator }
};

/**
 * Enterprise Blueprint: Data Quality Auditor (Hardened Graph)
 */
export const QUALITY_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Quality-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Data Analytics', reliability_tier: 'Gold' },
    policy: {
        egress_whitelist: ['quality-metrics.helix.os'],
        max_tokens: 6000,
        allow_file_system: true,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: { 
        name: 'Quality Agent',
        generateText: generateQualityResponse
    }
};

/**
 * Enterprise Blueprint: Global KPI Analyst (Hardened Graph)
 */
export const KPI_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'KPI-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Governance & Performance', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['bi.helix.os', 'forecasting.helix.os'],
        max_tokens: 10000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: { ...kpiPlatformOrchestrator }
};

/**
 * Enterprise Blueprint: Team Orchestrator (Hardened Graph)
 */
export const TEAM_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Team-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Orchestration', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['*'],
        max_tokens: 20000,
        allow_file_system: true,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: teamOrchestrator
};

/**
 * Enterprise Blueprint: Search & Discovery (Hardened Graph)
 */
export const SEARCH_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Search-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Discovery', reliability_tier: 'Gold' },
    policy: {
        egress_whitelist: ['search.helix.os', 'federated.clinivisa.com'],
        max_tokens: 8000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.FAST_DISCOVERY,
    },
    agent_config: searchPlatformOrchestrator
};

/**
 * Enterprise Blueprint: Strategic Insights (Hardened Graph)
 */
export const INSIGHTS_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Insights-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Strategy', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['insights.helix.os'],
        max_tokens: 12000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: insightsPlatformOrchestrator
};

/**
 * Enterprise Blueprint: Marketplace Concierge (Hardened Graph)
 */
export const MARKETPLACE_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Marketplace-v1-Enterprise',
    version: '1.0.0',
    metadata: { domain: 'Strategic Sourcing', reliability_tier: 'Gold' },
    policy: {
        egress_whitelist: ['*.snowflake.com', '*.databricks.com', 'iqvia.com'],
        max_tokens: 5000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: marketplacePlatformOrchestrator
};

/**
 * Enterprise Blueprint: AI Registry Concierge (Hardened Graph)
 */
export const REGISTRY_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Registry-v1-Enterprise',
    version: '1.0.0',
    metadata: { domain: 'AI Governance', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['huggingface.co', 'github.com', 'openai.com'],
        max_tokens: 10000,
        allow_file_system: true,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.BALANCED,
    },
    agent_config: registryPlatformOrchestrator
};

/**
 * Enterprise Blueprint: Trust Broker (Hardened Graph)
 */
export const TRUST_BLUEPRINT: AgentBlueprint = {
    blueprint_id: 'Trust-v2-Enterprise',
    version: '2.0.0',
    metadata: { domain: 'Risk Compliance', reliability_tier: 'Platinum' },
    policy: {
        egress_whitelist: ['compliance-registry.helix.os'],
        max_tokens: 5000,
        allow_file_system: false,
        audit_level: 'FULL',
        themis_compliance: true,
        security_mode: SecurityMode.ULTRA_SECURE,
    },
    agent_config: {
        name: 'Trust Broker',
        generateText: async (p: string) => {
            const res = await generateTrustReport([]);
            return { text: res.summary, data: res };
        }
    }
};

/**
 * Auto-provision the Nexus Registry for the enterprise mesh.
 */
export function initializeNexusMesh(): void {
    nexus.registerBlueprint(LIBRARIAN_BLUEPRINT);
    nexus.registerBlueprint(JARVIS_BLUEPRINT);
    nexus.registerBlueprint(REPORTING_BLUEPRINT);
    nexus.registerBlueprint(ACCESS_BLUEPRINT);
    nexus.registerBlueprint(QUALITY_BLUEPRINT);
    nexus.registerBlueprint(KPI_BLUEPRINT);
    nexus.registerBlueprint(TEAM_BLUEPRINT);
    nexus.registerBlueprint(SEARCH_BLUEPRINT);
    nexus.registerBlueprint(INSIGHTS_BLUEPRINT);
    nexus.registerBlueprint(MARKETPLACE_BLUEPRINT);
    nexus.registerBlueprint(REGISTRY_BLUEPRINT);
    nexus.registerBlueprint(TRUST_BLUEPRINT);
}
