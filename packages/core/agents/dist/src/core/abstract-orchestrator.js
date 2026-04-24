import { createRunContext, runMiddlewareStage, createAgentPipeline } from '../agent-middleware';
import { logger } from '../voltagent-config';
/**
 * Abstract Orchestrator — Unified Run-Context & Middleware Lifecycle (Finding F3)
 *
 * Provides a standardized base for all Helix OS orchestrators (Jarvis, Evidence, etc.)
 * to eliminate state-drift by enforcing a single, immutable run-context
 * that synchronizes telemetry, reasoning traces, and results.
 */
export class AbstractOrchestrator {
    constructor(customPipeline) {
        this.pipeline = customPipeline || createAgentPipeline();
    }
    /**
     * Unified execution lifecycle following Agno/Microsoft Agent Framework patterns.
     * beforeRun → [Sub-method implementation] → afterRun
     */
    async execute(directive, threadId = "default") {
        const ctx = createRunContext(this.agentId, this.agentName, directive);
        logger.info(`[${this.agentName}] STARTING RUN -> Thread: ${threadId}`);
        try {
            // 1. Lifecycle Hook: beforeRun (Guardrails, PII, Budget)
            await runMiddlewareStage('beforeRun', this.pipeline, ctx);
            // 2. Implementation: Delegate to concrete subclass
            const result = await this.performWork(ctx, threadId);
            // 3. Lifecycle Hook: afterRun (Telemetry, Synthesis, Analytics)
            ctx.endTime = Date.now();
            await runMiddlewareStage('afterRun', this.pipeline, ctx);
            logger.info(`[${this.agentName}] RUN COMPLETED (Latency: ${ctx.endTime - ctx.startTime}ms)`);
            return result;
        }
        catch (e) {
            logger.error(`[${this.agentName}] EXECUTION FAILED: ${e}`);
            return this.handleError(e, ctx);
        }
    }
}
//# sourceMappingURL=abstract-orchestrator.js.map