import { runSentinelCheck, SentinelResult } from "./sentinel-agent";
import { runSemanticMapping, SemanticMapping } from "./semantic-architect-agent";
import { runFitForPurposeCheck, FitForPurposeResult } from "./use-case-auditor-agent";
import { runBrokerChat, BrokerResponse } from "./insight-broker-agent";
import { AgenticDQMRequest, AgenticDQMResponse } from "./types";
import { MOCK_CLAIMS_ASSET_PROFILE } from "./data/mocks";

/**
 * Agentic DQM Orchestrator
 * Routes requests to the specialized sub-agents.
 */
export async function runAgenticDQM(request: AgenticDQMRequest): Promise<AgenticDQMResponse> {
    const timestamp = new Date().toISOString();

    switch (request.type) {

        case 'INGESTION':
            // 1. Run Sentinel (Hygiene)
            const sentinelResult = await runSentinelCheck(request.payload.metadata);

            // 2. If Clean/Warning, Run Semantic Architect (Context)
            let semanticResult = null;
            if (sentinelResult.status !== 'BLOCKED') {
                semanticResult = await runSemanticMapping(
                    request.payload.metadata.tableName,
                    request.payload.metadata.columns
                );
            }

            return {
                agent: 'Sentinel', // Primary agent for ingestion
                result: {
                    sentinel: sentinelResult,
                    semantic: semanticResult
                },
                timestamp
            };

        case 'FIT_CHECK':
            const fitResult = await runFitForPurposeCheck(
                request.payload.intent,
                request.payload.assetProfile
            );
            return {
                agent: 'Auditor',
                result: fitResult,
                timestamp
            };

        case 'CHAT':
            const chatResult = await runBrokerChat(
                request.payload.message,
                request.payload.context
            );

            // Intercept: If Broker detects a "Fit Check" intent, run the Auditor automatically
            if (chatResult.intent === 'ASSESS_QUALITY' && chatResult.user_intent) {
                // Mock Asset Profile for Demo (In real app, fetch from Metadata Store)
                // Mock Asset Profile for Demo (In real app, fetch from Metadata Store)
                const mockAssetProfile = MOCK_CLAIMS_ASSET_PROFILE;

                const fitResult = await runFitForPurposeCheck(
                    chatResult.user_intent,
                    mockAssetProfile
                );

                // Attach to response for UI update
                chatResult.visualization = {
                    type: 'scorecard',
                    data: fitResult // Logic to map FitResult to AssessmentResult happens here or in UI
                };
            }

            return {
                agent: 'Broker',
                result: chatResult,
                timestamp
            };

        default:
            throw new Error(`Unknown Request Type: ${request.type}`);
    }
}
