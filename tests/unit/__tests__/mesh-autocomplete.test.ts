import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getMeshTerms, clearMeshCache } from '@/lib/actions/research/mesh-autocomplete';
import { MeshTerm } from '@/types/research';

// Mock the fetch function globally
global.fetch = vi.fn();

describe('MeSH Autocomplete - getMeshTerms', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearMeshCache(); // Clear cache between tests
  });

  afterEach(() => {
    vi.clearAllMocks();
    clearMeshCache();
  });

  it('should fetch MeSH terms from API and return array of MeshTerm objects', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        result: [
          {
            id: 'D000001',
            label: 'Calcimycin',
            scopeNote: 'An antibiotic isolated from Streptomyces chartreosus.'
          },
          {
            id: 'D000002',
            label: 'Calcimycin Derivatives',
            scopeNote: 'Compounds derived from or related to calcimycin.'
          }
        ]
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await getMeshTerms('calcimycin');

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0]).toHaveProperty('id', 'D000001');
    expect(result[0]).toHaveProperty('preferredLabel', 'Calcimycin');
    expect(result[0]).toHaveProperty('scopeNote');
  });

  it('should limit results to 10 terms', async () => {
    const mockResults = Array.from({ length: 15 }, (_, i) => ({
      id: `D${String(i).padStart(6, '0')}`,
      label: `Term ${i}`,
      scopeNote: `Scope note ${i}`
    }));

    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        result: mockResults
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await getMeshTerms('test');

    expect(result.length).toBeLessThanOrEqual(10);
  });

  it('should cache results and return cached data on subsequent calls within 24 hours', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        result: [
          {
            id: 'D000003',
            label: 'Diabetes',
            scopeNote: 'A metabolic disorder.'
          }
        ]
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    // First call
    const result1 = await getMeshTerms('diabetes');
    expect(result1.length).toBe(1);

    // Second call with same query - should use cache
    const result2 = await getMeshTerms('diabetes');

    // Verify fetch was only called once
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(result1).toEqual(result2);
  });

  it('should handle API errors gracefully by returning empty array', async () => {
    (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

    const result = await getMeshTerms('invalid');

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it('should handle API returning non-ok status', async () => {
    const mockResponse = {
      ok: false,
      status: 500
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await getMeshTerms('error');

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it('should handle API returning malformed data', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        // Missing result field
        data: []
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await getMeshTerms('malformed');

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it('should call PubMed MeSH API with correct endpoint and query parameter', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({ result: [] })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    await getMeshTerms('test query');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('https://meshb.nlm.nih.gov/api/autocomplete')
    );
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('q=test%20query')
    );
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('limit=10')
    );
  });

  it('should map API response fields correctly to MeshTerm interface', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        result: [
          {
            id: 'D999999',
            label: 'Test Label',
            scopeNote: 'Test scope note'
          }
        ]
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await getMeshTerms('test');

    expect(result[0]).toMatchObject({
      id: 'D999999',
      preferredLabel: 'Test Label',
      scopeNote: 'Test scope note'
    });
  });
});
