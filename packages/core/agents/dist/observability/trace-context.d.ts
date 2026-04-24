/**
 * Trace Context — Request tracing across agents
 *
 * Provides W3C-style trace context propagation for the agent pipeline.
 * Each request gets a traceId; each processing step gets a spanId.
 */
export interface TraceContext {
    traceId: string;
    spanId: string;
    parentSpanId?: string;
    startTime: number;
    attributes: Record<string, string>;
}
export type CompletedSpan = TraceContext & {
    durationMs: number;
    endTime: number;
};
export declare function createTraceContext(attributes?: Record<string, string>): TraceContext;
export declare function createChildSpan(parent: TraceContext, attributes?: Record<string, string>): TraceContext;
export declare function completeSpan(ctx: TraceContext): CompletedSpan;
//# sourceMappingURL=trace-context.d.ts.map