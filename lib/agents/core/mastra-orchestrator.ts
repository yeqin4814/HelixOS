import { Workflow } from '@mastra/core/workflows';
import { AbstractOrchestrator } from './abstract-orchestrator';
import { AgentRunContext, runMiddlewareStage } from '../agent-middleware';
import { logger } from '../voltagent-config';

/**
 * Mastra Orchestrator Shim (Phase 4: Standardization)
 *
 * Standardizes the execution of Mastra workflows by wrapping them in the
 * AbstractOrchestrator lifecycle. This ensures all workflows automatically
 * inherit global telemetry, guardrails, and audit logging.
 */
export class MastraOrchestrator extends AbstractOrchestrator<any> {
  protected readonly agentId: string;
  public readonly agentName: string;
  private workflow: Workflow<any, any, any>;
  private responseKey?: string;

  constructor(
    workflow: Workflow<any, any, any>, 
    agentId: string, 
    agentName: string,
    responseKey?: string
  ) {
    super();
    this.workflow = workflow;
    this.agentId = agentId;
    this.agentName = agentName;
    this.responseKey = responseKey;
  }

  /**
   * Orchestrates the Mastra workflow execution with full middleware support.
   */
  protected async performWork(ctx: AgentRunContext, threadId: string): Promise<any> {
    logger.info(`[${this.agentName}] Executing Mastra Workflow: ${this.workflow.id}`);
    
    const run = await this.workflow.createRun();
    const result: any = await run.start({ inputData: { query: ctx.request } });

    // Populate context with results for middleware/telemetry
    ctx.results = result.results;
    
    // Attempt to auto-classify intent if available in results
    const classifierStep = Object.keys(result.results).find(k => k.includes('classifier') || k.includes('router'));
    if (classifierStep) {
        ctx.intent = result.results[classifierStep]?.output?.intent;
        await runMiddlewareStage('afterClassify', this.pipeline, ctx);
    }

    return {
      text: this.extractTextResponse(result),
      state: result,
      traces: ctx.traces,
      governance: ctx.governance,
      threadId
    };
  }

  /**
   * Heuristic to extract the most relevant text response from multi-step results.
   */
  private extractTextResponse(result: any): string {
    if (this.responseKey) {
        const [stepId, path] = this.responseKey.split('.');
        if (stepId && path) {
            return result.results[stepId]?.output?.[path] || "Response key not found.";
        }
        return result.results[this.responseKey]?.output || "Response key not found.";
    }

    // Heuristic: Check common step names and keys
    const steps = Object.keys(result.results);
    const synthesisStep = steps.find(s => s.includes('synthesis') || s.includes('fulfillment') || s.includes('generator'));
    
    if (synthesisStep) {
        const output = result.results[synthesisStep]?.output;
        return output?.response || output?.reason || output?.content || output?.text || (typeof output === 'string' ? output : "Synthesis complete.");
    }

    return "Workflow execution complete.";
  }

  protected handleError(error: any, ctx: AgentRunContext): any {
    logger.error(`[${this.agentName}] Workflow failed: ${error.message}`);
    return {
      text: `The ${this.agentName} encountered an operational error during processing.`,
      error: error.message,
      state: { finalResponse: "Error during workflow execution." },
      traces: ctx.traces
    };
  }
}
