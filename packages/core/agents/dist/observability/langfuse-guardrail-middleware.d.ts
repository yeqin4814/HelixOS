/**
 * Langfuse Guardrail Sync Middleware
 *
 * Pushes agent middleware guardrail violations and governance decisions
 * to Langfuse as structured traces and scores. This bridges the gap between
 * the local AgentRunContext lifecycle and persistent observability.
 *
 * Architecture:
 *   agent-middleware.ts (local lifecycle) → this middleware → Langfuse (persistent)
 */
import { AgentMiddleware } from "../agent-middleware";
/**
 * Middleware that synchronizes guardrail violations & governance decisions
 * to Langfuse after every agent run.
 */
export declare const langfuseGuardrailMiddleware: AgentMiddleware;
//# sourceMappingURL=langfuse-guardrail-middleware.d.ts.map