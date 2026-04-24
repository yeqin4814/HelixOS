/**
 * Agent Lightning Telemetry Bridge (TS -> Python)
 * Instruments the Scientific Research Squad with RL tracing.
 */
export interface LightningSpan {
    agent_id: string;
    trace_id: string;
    span_id: string;
    parent_id?: string;
    prompt: string;
    response?: string;
    reward?: number;
    metadata?: Record<string, any>;
}
/**
 * Emits an agent trace span to the Agent Lightning Bridge.
 */
export declare function emitLightningSpan(span: LightningSpan): Promise<boolean>;
/**
 * Records a result (reward) for a specific research trace.
 * This can come from In Silico simulation scores or PICO consistency checks.
 */
export declare function emitLightningReward(trace_id: string, score: number, reason: string): Promise<void>;
/**
 * Utility to generate a stable Trace ID for a research session.
 */
export declare function generateTraceId(context?: string): string;
//# sourceMappingURL=lightning-telemetry.d.ts.map