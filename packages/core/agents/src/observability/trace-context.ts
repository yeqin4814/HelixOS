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

export function createTraceContext(
  attributes: Record<string, string> = {}
): TraceContext {
  return {
    traceId: crypto.randomUUID(),
    spanId: crypto.randomUUID(),
    startTime: Date.now(),
    attributes,
  };
}

export function createChildSpan(
  parent: TraceContext,
  attributes: Record<string, string> = {}
): TraceContext {
  return {
    traceId: parent.traceId,
    spanId: crypto.randomUUID(),
    parentSpanId: parent.spanId,
    startTime: Date.now(),
    attributes,
  };
}

export function completeSpan(ctx: TraceContext): CompletedSpan {
  const endTime = Date.now();
  return {
    ...ctx,
    endTime,
    durationMs: endTime - ctx.startTime,
  };
}
