/**
 * Trace Context — Request tracing across agents
 *
 * Provides W3C-style trace context propagation for the agent pipeline.
 * Each request gets a traceId; each processing step gets a spanId.
 */
export function createTraceContext(attributes = {}) {
    return {
        traceId: crypto.randomUUID(),
        spanId: crypto.randomUUID(),
        startTime: Date.now(),
        attributes,
    };
}
export function createChildSpan(parent, attributes = {}) {
    return {
        traceId: parent.traceId,
        spanId: crypto.randomUUID(),
        parentSpanId: parent.spanId,
        startTime: Date.now(),
        attributes,
    };
}
export function completeSpan(ctx) {
    const endTime = Date.now();
    return Object.assign(Object.assign({}, ctx), { endTime, durationMs: endTime - ctx.startTime });
}
//# sourceMappingURL=trace-context.js.map