import { SentinelAgent } from "./sentinel-agent";
import { runSemanticMapping } from "./semantic-architect-agent";
import { runFitForPurposeCheck } from "./use-case-auditor-agent";
import { runBrokerChat } from "./insight-broker-agent";
import { AgenticDQMRequest, AgenticDQMResponse, toScore, toDatasetId } from "./types";
import { MOCK_CLAIMS_ASSET_PROFILE } from "./data/mocks";

/**
 * Agentic DQM Orchestrator (SOLID Version)
 * Routes requests to the specialized sub-agents.
 */
export async function runAgenticDQM(request: AgenticDQMRequest): Promise<AgenticDQMResponse> {
    const timestamp = new Date().toISOString();
    const sentinelAgent = new SentinelAgent();

    switch (request.type) {
        case 'INGESTION':
            // 1. Run Sentinel (Hygiene) and Semantic Architect (Context) in Parallel
            const [sentinelResult, semanticResultRaw] = await Promise.all([
                sentinelAgent.runCheck(request.payload.metadata),
                runSemanticMapping(
                    request.payload.metadata.tableName,
                    request.payload.metadata.columns
                )
            ]);

            // 2. Clear semantic context if data is blocked for safety
            const semanticResult = sentinelResult.status === 'BLOCKED' ? null : semanticResultRaw;

            return {
                agent: 'Sentinel',
                result: {
                    sentinel: sentinelResult,
                    semantic: semanticResult
                },
                timestamp
            };

        case 'FIT_CHECK':
            // Resolve Asset Profile (Mocked for Demo - Should be fetched in real scenario)
            const assetProfile = MOCK_CLAIMS_ASSET_PROFILE;

            const fitOutcome = await runFitForPurposeCheck(
                request.payload.stage, // Using stage as a proxy for intent in this demo
                assetProfile
            );

            return {
                agent: 'Auditor',
                result: {
                    ...fitOutcome,
                    fitScore: toScore(fitOutcome.score),
                    datasetId: request.payload.datasetId
                },
                timestamp
            };

        case 'CHAT':
            const chatResult = await runBrokerChat(
                request.payload.message,
                request.payload.context
            );

            // Intercept: If Broker detects a "Fit Check" intent, run the Auditor automatically
            if (chatResult.intent === 'ASSESS_QUALITY' && chatResult.user_intent) {
                const mockAssetProfile = MOCK_CLAIMS_ASSET_PROFILE;

                const autoFitResult = await runFitForPurposeCheck(
                    chatResult.user_intent,
                    mockAssetProfile
                );

                chatResult.visualization = {
                    type: 'scorecard',
                    data: {
                        ...autoFitResult,
                        fitScore: toScore(autoFitResult.score),
                        datasetId: toDatasetId("ds-claims-2024")
                    }
                };
            }

            return {
                agent: 'Broker',
                result: chatResult,
                timestamp
            };

        default:
            // @ts-expect-error - exhaustive check
            throw new Error(`Unknown Request Type: ${request.type}`);
    }
}
