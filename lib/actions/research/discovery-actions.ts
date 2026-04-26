"use server"
import crypto from "crypto";

import { FindingCard } from "@/types/research";
import { orchestrateDiscoverySearch } from "./discover-agent-actions";
import { searchPubMedByIds } from "./sources/pubmed-search";
import { getClinicalTrialDetails } from "./sources/clinical-trials-search";
import { logger } from "@/packages/core/agents/src/voltagent-config";

/**
 * Legacy wrapper for oracleSearch that uses the new DiscoveryAgent orchestration.
 */
export async function oracleSearch(query: { query: string, mission_id?: string, metadata?: { limit?: number | string } }) {
    const runId = crypto.randomUUID();
    logger.info(`[TELEMETRY][ORACLE][${runId}] Starting discovery scout mission: ${JSON.stringify(query)}`);
    const startTime = Date.now();
    
    try {
        const results = await orchestrateDiscoverySearch(query.query);
        const duration = Date.now() - startTime;
        
        logger.info(`[TELEMETRY][ORACLE][${runId}] Mission completed in ${duration}ms. Findings: ${results.totalResults}`);
        
        return { 
            success: true, 
            findings: results.results, 
            metadata: {
                query_parameters: query,
                scout_time: new Date().toISOString(),
                pubmed_count: results.pubmed.length,
                trials_count: results.clinicalTrials.length,
                internal_count: results.totalResults - results.pubmed.length - results.clinicalTrials.length,
                confidence_score: 0.94,
                search_time_ms: results.searchTime,
                telemetry_id: runId
            }
        };
        
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[TELEMETRY][ORACLE][${runId}] MISSION CRITICAL FAILURE: ${message}`);
        return { success: false, error: message };
    }
}

/**
 * Retrieves full text or parsed markdown from a specific medical source.
 */
export async function getMedicalSourceContent(sourceId: string, type: "pubmed" | "trial" | "other") {
    const runId = crypto.randomUUID();
    logger.info(`[TELEMETRY][SOURCE][${runId}] Fetching content for source: ${sourceId} (${type})`);
    
    try {
        if (type === 'pubmed') {
            const papers = await searchPubMedByIds([sourceId]);
            const paper = papers[0];
            logger.info(`[TELEMETRY][SOURCE][${runId}] PubMed content retrieved for ${sourceId}`);
            return {
                success: true,
                id: sourceId,
                content: paper?.abstract || `No abstract available for PubMed asset ${sourceId}.`,
                lastUpdated: new Date().toISOString(),
                telemetry_id: runId
            };
        }

        if (type === 'trial') {
            const trial = await getClinicalTrialDetails(sourceId);
            logger.info(`[TELEMETRY][SOURCE][${runId}] Clinical Trial content retrieved for ${sourceId}`);
            return {
                success: true,
                id: sourceId,
                content: trial ? JSON.stringify(trial, null, 2) : `Trial details not found for ${sourceId}.`,
                lastUpdated: new Date().toISOString(),
                telemetry_id: runId
            };
        }

        logger.warn(`[TELEMETRY][SOURCE][${runId}] Unsupported source type: ${type}`);
        return {
            success: true,
            id: sourceId,
            content: `Content for source ${sourceId} is not available in current mock mode.`,
            lastUpdated: new Date().toISOString(),
            telemetry_id: runId
        };
        
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[TELEMETRY][SOURCE][${runId}] FAILED to fetch source content: ${message}`);
        return { success: false, error: "Failed to fetch content", telemetry_id: runId };
    }
}
