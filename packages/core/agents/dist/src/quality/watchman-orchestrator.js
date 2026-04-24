/**
 * Watchman Orchestrator — Microsoft Agent Framework Refactor POC
 *
 * This follows the "Graph-based Orchestration" and "Message-Driven"
 * principles of the Microsoft Agent Framework RC.
 */
import { z } from 'zod';
import { fastModel, logger } from '../voltagent-config';
import { invokeModelPrompt } from '../model-invoke';
import { executeFreshnessCheck, executeVolumeCheck, executeSchemaCheck, FreshnessCheckOutputSchema, VolumeCheckOutputSchema, SchemaCheckOutputSchema } from '../tools/quality-tools';
// =============================================================================
// State & Message Definitions (Microsoft Framework Style)
// =============================================================================
export const WatchmanStateSchema = z.object({
    tableName: z.string(),
    checks: z.object({
        freshness: FreshnessCheckOutputSchema.optional(),
        volume: VolumeCheckOutputSchema.optional(),
        schema: SchemaCheckOutputSchema.optional(),
    }),
    summary: z.string().optional(),
    status: z.enum(['initializing', 'processing', 'complete', 'failed']),
    errors: z.array(z.string()).default([]),
});
// =============================================================================
// Graph Nodes (Deterministic Task Blocks)
// =============================================================================
class WatchmanOrchestrator {
    constructor(tableName) {
        this.state = {
            tableName,
            checks: {},
            status: 'initializing',
            errors: [],
        };
    }
    /**
     * Node 1: Freshness Check
     */
    async freshnessNode() {
        logger.info(`[Watchman Graph] Node: FreshnessCheck for ${this.state.tableName}`);
        try {
            const result = await executeFreshnessCheck({
                tableName: this.state.tableName,
                expectedIntervalHours: 24
            });
            this.state.checks.freshness = result;
            return result.isStale ? 'critical' : 'nominal';
        }
        catch (e) {
            this.state.errors.push(`Freshness check failed: ${e instanceof Error ? e.message : String(e)}`);
            return 'error';
        }
    }
    /**
     * Node 2: Volume Check
     */
    async volumeNode() {
        logger.info(`[Watchman Graph] Node: VolumeCheck for ${this.state.tableName}`);
        try {
            const result = await executeVolumeCheck({
                tableName: this.state.tableName,
                lookbackDays: 7,
                thresholdPercent: 20
            });
            this.state.checks.volume = result;
        }
        catch (e) {
            this.state.errors.push(`Volume check failed: ${e instanceof Error ? e.message : String(e)}`);
        }
    }
    /**
     * Node 3: Schema Check
     */
    async schemaNode() {
        logger.info(`[Watchman Graph] Node: SchemaCheck for ${this.state.tableName}`);
        try {
            const result = await executeSchemaCheck({
                tableName: this.state.tableName,
                includeTypes: true
            });
            this.state.checks.schema = result;
        }
        catch (e) {
            this.state.errors.push(`Schema check failed: ${e instanceof Error ? e.message : String(e)}`);
        }
    }
    /**
     * Node 4: Summary Narrative (LLM Driven via Clinivisa)
     */
    async summarizeNode() {
        var _a, _b, _c, _d, _e;
        logger.info(`[Watchman Graph] Node: NarrativeSummary via Clinivisa`);
        // Replicating the "The Watchman" specific persona/instructions
        const prompt = `
            You are The Watchman, responsible for data observability in Helix OS.
            Analyze these check results for table "${this.state.tableName}" and provide a concise operational summary.
            
            RESULTS:
            - Freshness: ${((_a = this.state.checks.freshness) === null || _a === void 0 ? void 0 : _a.isStale) ? 'STALE' : 'OK'} (${(_b = this.state.checks.freshness) === null || _b === void 0 ? void 0 : _b.hoursSinceUpdate}h since update)
            - Volume: ${((_c = this.state.checks.volume) === null || _c === void 0 ? void 0 : _c.isAnomaly) ? 'ANOMALY' : 'OK'} (${(_d = this.state.checks.volume) === null || _d === void 0 ? void 0 : _d.deviationPercent}% deviation)
            - Schema: ${((_e = this.state.checks.schema) === null || _e === void 0 ? void 0 : _e.hasChanges) ? 'HAS DRIFT' : 'STABLE'}
            
            Address the user directly. If there are critical failures, recommend escalating to The Investigator or The Diagnostician.
        `;
        try {
            // Using the fastModel which is already configured for Clinivisa
            // This ensures NO REGRESSION on connectivity.
            const response = await invokeModelPrompt(fastModel, prompt);
            this.state.summary = response || "Summary generated.";
        }
        catch (e) {
            this.state.summary = "Governance check complete. Detailed metrics available in state.";
            this.state.errors.push(`Summary generation failed: ${e instanceof Error ? e.message : String(e)}`);
        }
    }
    // =============================================================================
    // Orchestration Logic (Deterministic Edge Logic)
    // =============================================================================
    /**
     * Executes the graph workflow
     */
    async execute(options) {
        this.state.status = 'processing';
        // 1. Run Freshness (Primary Guard)
        const freshnessStatus = await this.freshnessNode();
        // Microsoft Framework Logic: 
        // We can define deterministic conditional edges here.
        // If freshness is a critical error, we might skip volume/schema to avoid garbage stats.
        if (freshnessStatus !== 'error') {
            // Run remaining checks in parallel (Concurrent Execution)
            await Promise.all([
                this.volumeNode(),
                this.schemaNode()
            ]);
        }
        // 2. Final Summarization (Final Node) - Optional for Graph embedding
        if (!(options === null || options === void 0 ? void 0 : options.skipSummary)) {
            await this.summarizeNode();
        }
        else {
            this.state.summary = "Watchman telemetry captured.";
        }
        this.state.status = 'complete';
        return this.state;
    }
}
/**
 * Adapter to maintain compatibility with existing Agent types
 * while using the new Orchestrator backend.
 */
export const watchmanOrchestrator = {
    name: 'The Watchman (Refactored)',
    purpose: 'Graph-based surveillance of table metadata',
    execute: async (tableName, options) => {
        const orchestrator = new WatchmanOrchestrator(tableName);
        return orchestrator.execute(options);
    }
};
//# sourceMappingURL=watchman-orchestrator.js.map