import { describe, it, expect, vi } from 'vitest';
import {
  AgentErrorEvent,
  AgentErrorEmitter,
  classifyAgentError,
  agentErrorEmitter,
} from '@/packages/core/agents/src/observability/agent-error-emitter';
import type { AgentRunResult } from '@/packages/core/agents/src/agent-middleware';

// =============================================================================
// classifyAgentError
// =============================================================================

describe('classifyAgentError', () => {
  it('classifies timeout errors as timeout', () => {
    const result = classifyAgentError(new Error('Request timed out'));
    expect(result.errorType).toBe('timeout');
    expect(result.recoverable).toBe(true);
  });

  it('classifies timeout errors from error with timeout in name', () => {
    const err = new Error('failed');
    err.name = 'TimeoutError';
    const result = classifyAgentError(err);
    expect(result.errorType).toBe('timeout');
    expect(result.recoverable).toBe(true);
  });

  it('classifies LLM errors as llm_error', () => {
    const result = classifyAgentError(new Error('LLM rate limit exceeded'));
    expect(result.errorType).toBe('llm_error');
    expect(result.recoverable).toBe(true);
  });

  it('classifies LLM errors from model/token keywords', () => {
    const result = classifyAgentError(new Error('model not found'));
    expect(result.errorType).toBe('llm_error');
  });

  it('classifies guardrail errors as guardrail', () => {
    const result = classifyAgentError(new Error('guardrail violation detected'));
    expect(result.errorType).toBe('guardrail');
    expect(result.recoverable).toBe(false);
  });

  it('classifies unknown errors as unknown', () => {
    const result = classifyAgentError(new Error('something weird'));
    expect(result.errorType).toBe('unknown');
    expect(result.recoverable).toBe(false);
  });

  it('handles non-Error values', () => {
    const result = classifyAgentError('string error');
    expect(result.errorType).toBe('unknown');
    expect(result.recoverable).toBe(false);
  });
});

// =============================================================================
// AgentErrorEmitter
// =============================================================================

describe('AgentErrorEmitter', () => {
  it('emit stores event in recent errors', () => {
    const emitter = new AgentErrorEmitter();
    const event: AgentErrorEvent = {
      agentId: 'a1',
      agentName: 'TestAgent',
      error: 'fail',
      errorType: 'unknown',
      timestamp: Date.now(),
      requestId: 'r1',
      recoverable: false,
    };
    emitter.emit(event);
    expect(emitter.getRecentErrors()).toContainEqual(event);
  });

  it('onError callback invoked on emit', () => {
    const emitter = new AgentErrorEmitter();
    const cb = vi.fn();
    emitter.onError(cb);
    const event: AgentErrorEvent = {
      agentId: 'a2',
      agentName: 'Agent2',
      error: 'boom',
      errorType: 'timeout',
      timestamp: Date.now(),
      requestId: 'r2',
      recoverable: true,
    };
    emitter.emit(event);
    expect(cb).toHaveBeenCalledWith(event);
  });

  it('onError unsubscribe stops callbacks', () => {
    const emitter = new AgentErrorEmitter();
    const cb = vi.fn();
    const unsub = emitter.onError(cb);
    unsub();
    emitter.emit({
      agentId: 'a3',
      agentName: 'Agent3',
      error: 'x',
      errorType: 'unknown',
      timestamp: Date.now(),
      requestId: 'r3',
      recoverable: false,
    });
    expect(cb).not.toHaveBeenCalled();
  });

  it('getRecentErrors returns most recent, limited to 100', () => {
    const emitter = new AgentErrorEmitter();
    for (let i = 0; i < 110; i++) {
      emitter.emit({
        agentId: `a${i}`,
        agentName: `Agent${i}`,
        error: `err${i}`,
        errorType: 'unknown',
        timestamp: i,
        requestId: `r${i}`,
        recoverable: false,
      });
    }
    const recent = emitter.getRecentErrors();
    expect(recent).toHaveLength(100);
    // Should keep the most recent (last 100), so first should be index 10
    expect(recent[0].agentId).toBe('a10');
    expect(recent[99].agentId).toBe('a109');
  });

  it('getRecentErrors respects limit parameter', () => {
    const emitter = new AgentErrorEmitter();
    for (let i = 0; i < 10; i++) {
      emitter.emit({
        agentId: `a${i}`,
        agentName: `Agent${i}`,
        error: `err${i}`,
        errorType: 'unknown',
        timestamp: i,
        requestId: `r${i}`,
        recoverable: false,
      });
    }
    const recent = emitter.getRecentErrors(3);
    expect(recent).toHaveLength(3);
  });

  it('exports a singleton agentErrorEmitter', () => {
    expect(agentErrorEmitter).toBeInstanceOf(AgentErrorEmitter);
  });
});

// =============================================================================
// AgentRunResult degraded flag
// =============================================================================

describe('AgentRunResult degraded flag', () => {
  it('accepts degraded and degradedReason fields', () => {
    const result: AgentRunResult = {
      text: 'response',
      context: {} as any,
      blocked: false,
      degraded: true,
      degradedReason: 'agent timeout',
    };
    expect(result.degraded).toBe(true);
    expect(result.degradedReason).toBe('agent timeout');
  });

  it('degraded fields are optional', () => {
    const result: AgentRunResult = {
      text: 'ok',
      context: {} as any,
      blocked: false,
    };
    expect(result.degraded).toBeUndefined();
    expect(result.degradedReason).toBeUndefined();
  });
});
