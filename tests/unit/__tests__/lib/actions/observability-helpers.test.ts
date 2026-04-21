import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createLangfuseHeaders, fetchLangfuse } from '../../../lib/actions/observability-helpers';
import * as fs from 'fs';
import * as path from 'path';

describe('observability-helpers', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  describe('createLangfuseHeaders', () => {
    it('returns null when env vars missing', () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', '');
      vi.stubEnv('LANGFUSE_SECRET_KEY', '');
      expect(createLangfuseHeaders()).toBeNull();
    });

    it('returns null when only public key set', () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', 'pk-test');
      vi.stubEnv('LANGFUSE_SECRET_KEY', '');
      expect(createLangfuseHeaders()).toBeNull();
    });

    it('returns Basic auth headers when configured', () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', 'pk-test');
      vi.stubEnv('LANGFUSE_SECRET_KEY', 'sk-test');
      const headers = createLangfuseHeaders();
      expect(headers).not.toBeNull();
      expect(headers!.Authorization).toMatch(/^Basic /);
      expect(headers!['Content-Type']).toBe('application/json');
      // Verify the base64 encoding
      const encoded = Buffer.from('pk-test:sk-test').toString('base64');
      expect(headers!.Authorization).toBe(`Basic ${encoded}`);
    });
  });

  describe('fetchLangfuse', () => {
    it('returns error when not configured (headers null)', async () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', '');
      vi.stubEnv('LANGFUSE_SECRET_KEY', '');
      const result = await fetchLangfuse('/api/public/traces');
      expect(result.data).toBeNull();
      expect(result.error).toBeTruthy();
      expect(result.error).toContain('not configured');
    });

    it('returns data on success', async () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', 'pk-test');
      vi.stubEnv('LANGFUSE_SECRET_KEY', 'sk-test');
      vi.stubEnv('LANGFUSE_BASE_URL', 'https://langfuse.test');

      const mockData = { traces: [{ id: '1' }] };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      });

      const result = await fetchLangfuse<typeof mockData>('/api/public/traces');
      expect(result.data).toEqual(mockData);
      expect(result.error).toBeNull();
      expect(global.fetch).toHaveBeenCalledWith(
        'https://langfuse.test/api/public/traces',
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: expect.stringMatching(/^Basic /) }),
        })
      );
    });

    it('returns error on API failure', async () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', 'pk-test');
      vi.stubEnv('LANGFUSE_SECRET_KEY', 'sk-test');

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        statusText: 'Forbidden',
      });

      const result = await fetchLangfuse('/api/public/traces');
      expect(result.data).toBeNull();
      expect(result.error).toBeTruthy();
      expect(result.error).toContain('Forbidden');
    });

    it('returns error on network exception', async () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', 'pk-test');
      vi.stubEnv('LANGFUSE_SECRET_KEY', 'sk-test');

      global.fetch = vi.fn().mockRejectedValue(new Error('Network timeout'));

      const result = await fetchLangfuse('/api/public/traces');
      expect(result.data).toBeNull();
      expect(result.error).toContain('Network timeout');
    });

    it('passes revalidate option', async () => {
      vi.stubEnv('LANGFUSE_PUBLIC_KEY', 'pk-test');
      vi.stubEnv('LANGFUSE_SECRET_KEY', 'sk-test');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await fetchLangfuse('/api/public/traces', { revalidate: 60 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ next: { revalidate: 60 } })
      );
    });
  });

  describe('no mock/fake data in observability-actions', () => {
    it('does not contain hardcoded mock data values', () => {
      const filePath = path.join(__dirname, '../../../lib/actions/observability-actions.ts');
      const content = fs.readFileSync(filePath, 'utf-8');

      // No fake latency/traces/cost values
      expect(content).not.toContain('"42ms"');
      expect(content).not.toContain('1284');
      expect(content).not.toContain('"$12.42"');

      // No Math.random() fallbacks
      expect(content).not.toMatch(/Math\.random\(\)/);
    });

    it('does not return success:true on API failure', () => {
      const filePath = path.join(__dirname, '../../../lib/actions/observability-actions.ts');
      const content = fs.readFileSync(filePath, 'utf-8');

      // The pattern of returning success:true in a !response.ok block should not exist
      // We check that there's no "success: true" immediately after a !response.ok check
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('!response.ok')) {
          // Check the next ~10 lines for success: true before any throw/return false
          const block = lines.slice(i, i + 12).join('\n');
          if (!block.includes('throw') && !block.includes('success: false')) {
            expect(block).not.toContain('success: true');
          }
        }
      }
    });
  });
});
