import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock browser globals before import
vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true })));
vi.stubGlobal('window', { location: { href: 'https://example.com/page' } });
vi.stubGlobal('navigator', { userAgent: 'test-agent' });

import { ClientErrorReporter, clientErrorReporter } from '@/lib/client/error-reporter';

describe('ClientErrorReporter', () => {
  let reporter: ClientErrorReporter;

  beforeEach(() => {
    vi.mocked(fetch).mockClear();
    vi.mocked(fetch).mockResolvedValue({ ok: true } as Response);
    reporter = new ClientErrorReporter({ endpoint: '/api/errors', batchSize: 5, flushIntervalMs: 10000, maxQueueSize: 10 });
  });

  it('capture adds error to queue', () => {
    reporter.capture(new Error('test error'));
    expect(reporter.getQueueSize()).toBe(1);
  });

  it('captureMessage adds string error to queue', () => {
    reporter.captureMessage('something went wrong');
    expect(reporter.getQueueSize()).toBe(1);
  });

  it('getQueueSize returns correct count', () => {
    expect(reporter.getQueueSize()).toBe(0);
    reporter.capture(new Error('a'));
    reporter.capture(new Error('b'));
    expect(reporter.getQueueSize()).toBe(2);
  });

  it('flush sends errors via fetch', async () => {
    reporter.capture(new Error('err1'));
    await reporter.flush();
    expect(fetch).toHaveBeenCalledTimes(1);
    const call = vi.mocked(fetch).mock.calls[0];
    expect(call[0]).toBe('/api/errors');
    const body = JSON.parse(call[1]?.body as string);
    expect(body.errors).toHaveLength(1);
    expect(body.errors[0].message).toBe('err1');
  });

  it('flush clears queue after sending', async () => {
    reporter.capture(new Error('err'));
    await reporter.flush();
    expect(reporter.getQueueSize()).toBe(0);
  });

  it('auto-flush when batchSize reached', async () => {
    for (let i = 0; i < 5; i++) {
      reporter.capture(new Error(`err${i}`));
    }
    // Wait a tick for the auto-flush promise
    await new Promise((r) => setTimeout(r, 0));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('max queue size drops oldest', () => {
    const r = new ClientErrorReporter({ maxQueueSize: 10, batchSize: 100 });
    for (let i = 0; i < 12; i++) {
      r.captureMessage(`msg${i}`);
    }
    expect(r.getQueueSize()).toBe(10);
  });

  it('setContext adds to all subsequent captures', () => {
    reporter.setContext('userId', '42');
    reporter.capture(new Error('ctx error'));
    // Flush to inspect the payload
    reporter.flush();
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
    expect(body.errors[0].metadata).toEqual(expect.objectContaining({ userId: '42' }));
  });

  it('capture includes error stack', () => {
    const err = new Error('stack test');
    reporter.capture(err);
    reporter.flush();
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
    expect(body.errors[0].stack).toBeDefined();
    expect(body.errors[0].stack).toContain('stack test');
  });

  it('does not throw if flush fetch fails', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('network fail'));
    reporter.capture(new Error('err'));
    await expect(reporter.flush()).resolves.toBeUndefined();
  });

  it('clientErrorReporter singleton exists with default endpoint', () => {
    expect(clientErrorReporter).toBeInstanceOf(ClientErrorReporter);
  });
});
