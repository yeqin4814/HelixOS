import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  TraceContext,
  CompletedSpan,
  createTraceContext,
  createChildSpan,
  completeSpan,
} from '../../../lib/agents/observability/trace-context';

describe('trace-context', () => {
  describe('createTraceContext', () => {
    it('generates unique traceId and spanId', () => {
      const ctx1 = createTraceContext();
      const ctx2 = createTraceContext();
      expect(ctx1.traceId).toBeDefined();
      expect(ctx1.spanId).toBeDefined();
      expect(ctx1.traceId).not.toBe(ctx2.traceId);
      expect(ctx1.spanId).not.toBe(ctx2.spanId);
    });

    it('accepts optional attributes', () => {
      const ctx = createTraceContext({ agent: 'cfo', intent: 'forecast' });
      expect(ctx.attributes).toEqual({ agent: 'cfo', intent: 'forecast' });
    });

    it('defaults attributes to empty object', () => {
      const ctx = createTraceContext();
      expect(ctx.attributes).toEqual({});
    });

    it('sets startTime', () => {
      const before = Date.now();
      const ctx = createTraceContext();
      expect(ctx.startTime).toBeGreaterThanOrEqual(before);
      expect(ctx.startTime).toBeLessThanOrEqual(Date.now());
    });

    it('has no parentSpanId', () => {
      const ctx = createTraceContext();
      expect(ctx.parentSpanId).toBeUndefined();
    });
  });

  describe('createChildSpan', () => {
    let parent: TraceContext;

    beforeEach(() => {
      parent = createTraceContext({ agent: 'root' });
    });

    it('preserves parent traceId', () => {
      const child = createChildSpan(parent);
      expect(child.traceId).toBe(parent.traceId);
    });

    it('sets parentSpanId to parent spanId', () => {
      const child = createChildSpan(parent);
      expect(child.parentSpanId).toBe(parent.spanId);
    });

    it('generates a new spanId', () => {
      const child = createChildSpan(parent);
      expect(child.spanId).not.toBe(parent.spanId);
      expect(child.spanId).toBeDefined();
    });

    it('accepts optional attributes', () => {
      const child = createChildSpan(parent, { step: 'classify' });
      expect(child.attributes).toEqual({ step: 'classify' });
    });

    it('defaults attributes to empty object', () => {
      const child = createChildSpan(parent);
      expect(child.attributes).toEqual({});
    });
  });

  describe('completeSpan', () => {
    it('calculates durationMs correctly', async () => {
      const ctx = createTraceContext();
      // Simulate some elapsed time
      await new Promise((r) => setTimeout(r, 50));
      const completed = completeSpan(ctx);
      expect(completed.durationMs).toBeGreaterThanOrEqual(40);
      expect(completed.durationMs).toBeLessThan(500);
    });

    it('sets endTime', () => {
      const ctx = createTraceContext();
      const completed = completeSpan(ctx);
      expect(completed.endTime).toBeDefined();
      expect(completed.endTime).toBeGreaterThanOrEqual(ctx.startTime);
    });

    it('preserves original trace context fields', () => {
      const ctx = createTraceContext({ key: 'value' });
      const completed = completeSpan(ctx);
      expect(completed.traceId).toBe(ctx.traceId);
      expect(completed.spanId).toBe(ctx.spanId);
      expect(completed.startTime).toBe(ctx.startTime);
      expect(completed.attributes).toEqual({ key: 'value' });
    });
  });
});
