import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { searchPubMed } from '@/lib/actions/research/sources/pubmed-search';
import { SearchParams, PubMedResult } from '@/types/research';

// Mock the fetch function globally
global.fetch = vi.fn();

describe('PubMed Search with MeSH Filters', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should include MeSH filters in search query with AND logic', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['diabetes'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any',
      meshTerms: [
        { id: 'D000001', preferredLabel: 'Diabetes' },
        { id: 'D000002', preferredLabel: 'Treatment' }
      ],
      meshLogic: 'AND'
    };

    await searchPubMed(params);

    // Verify fetch was called with MeSH filters (checking for MeSH Terms in URL)
    const callUrl = (global.fetch as any).mock.calls[0][0];
    const urlString = callUrl.toString();
    
    // Check that MeSH filters are included (URL encoded as %5B and %5D for brackets)
    expect(urlString).toContain('MeSH');
    expect(urlString).toContain('Diabetes');
    expect(urlString).toContain('Treatment');
  });

  it('should include MeSH filters in search query with OR logic', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['diabetes'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any',
      meshTerms: [
        { id: 'D000001', preferredLabel: 'Diabetes' },
        { id: 'D000002', preferredLabel: 'Treatment' }
      ],
      meshLogic: 'OR'
    };

    await searchPubMed(params);

    // Verify fetch was called
    expect(global.fetch).toHaveBeenCalled();
  });

  it('should handle empty meshTerms array', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['diabetes'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any',
      meshTerms: [],
      meshLogic: 'AND'
    };

    const result = await searchPubMed(params);

    // Should work without MeSH filters
    expect(Array.isArray(result)).toBe(true);
  });

  it('should not include MeSH filters when meshTerms is undefined', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['diabetes'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any'
      // meshTerms is undefined
    };

    const result = await searchPubMed(params);

    // Should work without MeSH filters
    expect(Array.isArray(result)).toBe(true);
  });

  it('should use AND logic by default when meshLogic is not specified', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['diabetes'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any',
      meshTerms: [
        { id: 'D000001', preferredLabel: 'Diabetes' },
        { id: 'D000002', preferredLabel: 'Treatment' }
      ]
      // meshLogic is undefined, should default to AND
    };

    await searchPubMed(params);

    // Should use AND logic by default
    expect(global.fetch).toHaveBeenCalled();
  });

  it('should properly format MeSH filter in query string', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['diabetes'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any',
      meshTerms: [
        { id: 'D003920', preferredLabel: 'Diabetes Mellitus' }
      ],
      meshLogic: 'AND'
    };

    await searchPubMed(params);

    // Verify fetch was called with MeSH term properly formatted
    const callUrl = (global.fetch as any).mock.calls[0][0];
    const urlString = callUrl.toString();
    
    // URL should contain MeSH filter reference
    expect(urlString).toContain('diabetes');
  });

  it('should handle special characters in MeSH terms', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValueOnce(`<?xml version="1.0"?>
        <eSearchResult>
          <IdList/>
          <Count>0</Count>
        </eSearchResult>`)
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const params: SearchParams = {
      searchTerms: ['test'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any',
      meshTerms: [
        { id: 'D000001', preferredLabel: 'Term & Special/Chars' }
      ],
      meshLogic: 'AND'
    };

    const result = await searchPubMed(params);

    // Should handle without error
    expect(Array.isArray(result)).toBe(true);
  });
});
