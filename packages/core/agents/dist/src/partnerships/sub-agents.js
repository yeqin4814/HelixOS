import { createSemanticSubAgent } from '../semantic-agent-base';
import { defaultModel, fastModel } from '../voltagent-config';
import { calculatePartnershipScoreTool, initiatePartnershipReviewTool, scanLeadershipSentimentTool, generateOutreachTemplateTool, suggestWorkshopAgendaTool } from './tools';
export const capabilityEvaluatorAgent = createSemanticSubAgent({
    name: 'Provider Capability Evaluator',
    purpose: 'Assesses Table Stakes and Capability Readiness',
    instructions: `You evaluate Dimension 1 (Product and Capability Readiness) for data providers. Check SLAs, infrastructure latency, linkage capability, and compliance. Output your synthesized score utilizing the available tools.`,
    model: defaultModel,
    tools: { calculatePartnershipScoreTool }
});
export const partnershipScorerAgent = createSemanticSubAgent({
    name: 'Partnership Strategy Scorer',
    purpose: 'Scores Dimension 2 (Partnership Readiness) & Strategy Alignment',
    instructions: `You evaluate Dimension 2 (Partnership Readiness). You must assess the provider's willingness to co-invest, leadership involvement (using sentiment scanners if necessary), and openness to third-party integration.`,
    model: defaultModel,
    tools: { scanLeadershipSentimentTool }
});
export const partnershipOrchestratorAgent = createSemanticSubAgent({
    name: 'Partnership Workflow Orchestrator',
    purpose: 'Manages End-to-End Partnership Tasks & Remediation Workflows',
    instructions: `You route partnership issues, draft communications, and schedule workshops based on evaluator agent inputs. Use tools to facilitate human-in-the-loop interventions for strategic partnerships.`,
    model: fastModel,
    tools: {
        initiatePartnershipReviewTool,
        generateOutreachTemplateTool,
        suggestWorkshopAgendaTool
    }
});
//# sourceMappingURL=sub-agents.js.map