import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { parseIntentWithAgent } from '@/lib/actions/research/discover-agent-actions';
import { SearchParams } from '@/types/research';

// Mock the fetch function globally
global.fetch = vi.fn();

describe('parseIntentWithAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should parse a natural language query into SearchParams', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                searchTerms: ['diabetes management', 'RCT'],
                evidenceLevel: 'RCT',
                population: 'adults',
                timeHorizon: 'last 5 years',
                studyDesign: 'randomized controlled trial'
              })
            }
          }
        ]
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await parseIntentWithAgent('What are the latest RCTs on diabetes management in adults?');

    expect(result).toBeDefined();
    expect(result.searchTerms).toBeInstanceOf(Array);
    expect(result.searchTerms).toContain('diabetes management');
    expect(result.evidenceLevel).toBe('RCT');
    expect(result.population).toBe('adults');
    expect(result.timeHorizon).toBe('last 5 years');
    expect(result.studyDesign).toBe('randomized controlled trial');

    // Verify fetch was called with correct parameters
    expect(global.fetch).toHaveBeenCalledWith(
      'https://ollama.clinivisa.com/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.stringContaining('gemma4:31b')
      })
    );
  });

  it('should handle Ollama API errors with fallback to keyword extraction', async () => {
    // Mock a network error
    (global.fetch as any).mockRejectedValueOnce(new Error('Network timeout'));

    const result = await parseIntentWithAgent('What are the latest RCTs on diabetes management?');

    expect(result).toBeDefined();
    expect(result.searchTerms).toBeInstanceOf(Array);
    // First 2-3 words should be extracted as search terms
    expect(result.searchTerms.length).toBeGreaterThan(0);
    expect(result.evidenceLevel).toBe('any');
    expect(result.population).toBe('any');
    expect(result.timeHorizon).toBe('any');
    expect(result.studyDesign).toBe('any');
  });

  it('should handle JSON parsing errors with fallback', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: 'Invalid JSON response'
            }
          }
        ]
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await parseIntentWithAgent('What are the latest RCTs on diabetes?');

    expect(result).toBeDefined();
    expect(result.searchTerms).toBeInstanceOf(Array);
    expect(result.evidenceLevel).toBe('any');
    expect(result.population).toBe('any');
  });

  it('should extract keywords as fallback when API response is empty', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: []
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await parseIntentWithAgent('diabetes management RCT');

    expect(result).toBeDefined();
    expect(result.searchTerms).toBeInstanceOf(Array);
    expect(result.searchTerms.length).toBeGreaterThan(0);
    expect(result.evidenceLevel).toBe('any');
  });

  it('should validate SearchParams interface structure', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                searchTerms: ['cancer therapy'],
                evidenceLevel: 'meta-analysis',
                population: 'elderly',
                timeHorizon: 'last 1 year',
                studyDesign: 'observational'
              })
            }
          }
        ]
      })
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await parseIntentWithAgent('meta-analysis on cancer therapy for elderly');

    // Verify all required fields are present and have correct types
    expect(result).toHaveProperty('searchTerms');
    expect(result).toHaveProperty('evidenceLevel');
    expect(result).toHaveProperty('population');
    expect(result).toHaveProperty('timeHorizon');
    expect(result).toHaveProperty('studyDesign');

    expect(typeof result.searchTerms).toBe('object');
    expect(typeof result.evidenceLevel).toBe('string');
    expect(typeof result.population).toBe('string');
    expect(typeof result.timeHorizon).toBe('string');
    expect(typeof result.studyDesign).toBe('string');
  });
});
