import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  translateQuery,
  clearTranslationCache,
} from '@/lib/i18n/language-service';
import { type SupportedLanguage } from '@/types/research';

// Mock fetch for LLM translation
global.fetch = vi.fn();

describe('Language Service - Query Translation', () => {
  beforeEach(() => {
    clearTranslationCache();
    vi.clearAllMocks();
  });

  describe('translateQuery', () => {
    it('should return original query when source and target languages are the same', async () => {
      const query = 'cancer treatment';
      const result = await translateQuery(query, 'en', 'en');
      expect(result).toBe(query);
    });

    it('should translate query from English to Spanish', async () => {
      const query = 'cancer treatment';
      const expected = 'tratamiento del cáncer';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      const result = await translateQuery(query, 'en', 'es');
      expect(result).toBe(expected);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should translate query from English to French', async () => {
      const query = 'diabetes mellitus';
      const expected = 'diabète sucré';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      const result = await translateQuery(query, 'en', 'fr');
      expect(result).toBe(expected);
    });

    it('should translate query from English to German', async () => {
      const query = 'hypertension';
      const expected = 'Bluthochdruck';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      const result = await translateQuery(query, 'en', 'de');
      expect(result).toBe(expected);
    });

    it('should translate query from English to Chinese (Simplified)', async () => {
      const query = 'heart disease';
      const expected = '心脏病';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      const result = await translateQuery(query, 'en', 'zh');
      expect(result).toBe(expected);
    });

    it('should translate query from English to Japanese', async () => {
      const query = 'stroke prevention';
      const expected = '脳卒中予防';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      const result = await translateQuery(query, 'en', 'ja');
      expect(result).toBe(expected);
    });

    it('should cache translation and avoid redundant LLM calls', async () => {
      const query = 'cancer treatment';
      const expected = 'tratamiento del cáncer';

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      // First call
      const result1 = await translateQuery(query, 'en', 'es');
      expect(result1).toBe(expected);
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const result2 = await translateQuery(query, 'en', 'es');
      expect(result2).toBe(expected);
      expect(global.fetch).toHaveBeenCalledTimes(1); // Still 1, not 2
    });

    it('should handle different queries separately in cache', async () => {
      const query1 = 'cancer treatment';
      const query2 = 'diabetes management';
      const expected1 = 'tratamiento del cáncer';
      const expected2 = 'manejo de la diabetes';

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            choices: [{ message: { content: expected1 } }],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            choices: [{ message: { content: expected2 } }],
          }),
        });

      const result1 = await translateQuery(query1, 'en', 'es');
      const result2 = await translateQuery(query2, 'en', 'es');

      expect(result1).toBe(expected1);
      expect(result2).toBe(expected2);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('should return original query if translation API fails', async () => {
      const query = 'cancer treatment';

      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const result = await translateQuery(query, 'en', 'es');
      expect(result).toBe(query);
    });

    it('should return original query if fetch throws error', async () => {
      const query = 'cancer treatment';

      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      const result = await translateQuery(query, 'en', 'es');
      expect(result).toBe(query);
    });

    it('should trim whitespace from translated result', async () => {
      const query = 'cancer treatment';
      const expected = 'tratamiento del cáncer';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: `  ${expected}  \n` } }],
        }),
      });

      const result = await translateQuery(query, 'en', 'es');
      expect(result).toBe(expected);
    });

    it('should support translation between non-English languages', async () => {
      const query = 'tratamiento del cáncer';
      const expected = 'traitement du cancer';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      const result = await translateQuery(query, 'es', 'fr');
      expect(result).toBe(expected);
    });
  });

  describe('clearTranslationCache', () => {
    it('should clear the cache and force new API call', async () => {
      const query = 'cancer treatment';
      const expected = 'tratamiento del cáncer';

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: expected } }],
        }),
      });

      // First call
      await translateQuery(query, 'en', 'es');
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Clear cache
      clearTranslationCache();

      // Second call should hit API again
      await translateQuery(query, 'en', 'es');
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });
});
