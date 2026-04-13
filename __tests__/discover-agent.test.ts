import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { parseIntentWithAgent } from '@/lib/actions/research/discover-agent-actions';
import { searchPubMed } from '@/lib/actions/research/sources/pubmed-search';
import { SearchParams, PubMedResult } from '@/types/research';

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

describe('searchPubMed', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should search PubMed with diabetes RCT and return valid PubMedResult array', async () => {
    // Mock the esearch API response (returns PMIDs)
    const esearchXml = `<?xml version="1.0" ?>
<!DOCTYPE eSearchResult PUBLIC "-//NLM//DTD eSearchResult, 11 May 2002//EN"
"https://www.ncbi.nlm.nih.gov/corehtml/query/DTD/eSearch_020511.dtd">
<eSearchResult>
  <Count>100</Count>
  <RetMax>20</RetMax>
  <IdList>
    <Id>29876543</Id>
    <Id>29876544</Id>
  </IdList>
</eSearchResult>`;

    // Mock the efetch API response (returns full records)
    const efetchXml = `<?xml version="1.0" ?>
<!DOCTYPE PubmedArticleSet PUBLIC "-//NLM//DTD PubMedArticle, 1st January 2019//EN"
"https://dtd.nlm.nih.gov/ncbi/pubmed/out/pubmed_190101.dtd">
<PubmedArticleSet>
  <PubmedArticle>
    <MedlineCitation Status="PubMed">
      <PMID>29876543</PMID>
      <Article PubModel="Electronic">
        <ArticleTitle>Randomized controlled trial of diabetes management in adults</ArticleTitle>
        <AuthorList>
          <Author>
            <LastName>Smith</LastName>
            <ForeName>John</ForeName>
          </Author>
          <Author>
            <LastName>Doe</LastName>
            <ForeName>Jane</ForeName>
          </Author>
        </AuthorList>
        <Journal>
          <Title>Diabetes Care</Title>
        </Journal>
        <ArticleDate DateType="Electronic">
          <Year>2020</Year>
        </ArticleDate>
        <Abstract>
          <AbstractText>This study examines the effects of randomized controlled trial intervention in diabetes management. Results show significant improvement in HbA1c levels.</AbstractText>
        </Abstract>
      </Article>
      <Article>
        <ELocationID EIdType="doi">10.2337/dc20-1234</ELocationID>
      </Article>
    </MedlineCitation>
  </PubmedArticle>
  <PubmedArticle>
    <MedlineCitation Status="PubMed">
      <PMID>29876544</PMID>
      <Article PubModel="Electronic">
        <ArticleTitle>Management strategies for type 2 diabetes in adults</ArticleTitle>
        <AuthorList>
          <Author>
            <LastName>Johnson</LastName>
            <ForeName>Mike</ForeName>
          </Author>
        </AuthorList>
        <Journal>
          <Title>The Lancet</Title>
        </Journal>
        <ArticleDate DateType="Electronic">
          <Year>2021</Year>
        </ArticleDate>
        <Abstract>
          <AbstractText>This meta-analysis reviews current management approaches for type 2 diabetes. Evidence supports intensive glucose control in selected populations.</AbstractText>
        </Abstract>
      </Article>
    </MedlineCitation>
  </PubmedArticle>
</PubmedArticleSet>`;

    // Setup fetch mocks to return XML responses
    let callCount = 0;
    (global.fetch as any).mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        // First call is esearch
        return Promise.resolve({
          ok: true,
          text: () => Promise.resolve(esearchXml)
        });
      } else {
        // Second call is efetch
        return Promise.resolve({
          ok: true,
          text: () => Promise.resolve(efetchXml)
        });
      }
    });

    const searchParams: SearchParams = {
      searchTerms: ['diabetes management'],
      evidenceLevel: 'RCT',
      population: 'adults',
      timeHorizon: 'last 5 years',
      studyDesign: 'randomized controlled trial'
    };

    const results = await searchPubMed(searchParams);

    expect(results).toBeInstanceOf(Array);
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(20);

    // Validate first result structure
    const firstResult = results[0] as PubMedResult;
    expect(firstResult).toHaveProperty('pmid');
    expect(firstResult).toHaveProperty('title');
    expect(firstResult).toHaveProperty('authors');
    expect(firstResult).toHaveProperty('journal');
    expect(firstResult).toHaveProperty('publicationYear');
    expect(firstResult).toHaveProperty('abstract');
    expect(firstResult).toHaveProperty('url');
    expect(firstResult).toHaveProperty('evidenceLevel');

    expect(typeof firstResult.pmid).toBe('string');
    expect(typeof firstResult.title).toBe('string');
    expect(Array.isArray(firstResult.authors)).toBe(true);
    expect(typeof firstResult.journal).toBe('string');
    expect(typeof firstResult.publicationYear).toBe('number');
    expect(typeof firstResult.abstract).toBe('string');
    expect(typeof firstResult.url).toBe('string');
    expect(typeof firstResult.evidenceLevel).toBe('string');

    // Verify evidence level inference from title
    expect(firstResult.evidenceLevel).toBe('RCT');
    expect(firstResult.url).toContain('29876543');
  });

  it('should handle PubMed API errors gracefully by returning empty array', async () => {
    (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

    const searchParams: SearchParams = {
      searchTerms: ['invalid query'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any'
    };

    const results = await searchPubMed(searchParams);

    expect(results).toBeInstanceOf(Array);
    expect(results.length).toBe(0);
  });

  it('should infer evidenceLevel from article content keywords', async () => {
    const esearchXml = `<?xml version="1.0" ?>
<eSearchResult>
  <Count>10</Count>
  <RetMax>20</RetMax>
  <IdList>
    <Id>12345678</Id>
  </IdList>
</eSearchResult>`;

    const efetchXml = `<?xml version="1.0" ?>
<PubmedArticleSet>
  <PubmedArticle>
    <MedlineCitation Status="PubMed">
      <PMID>12345678</PMID>
      <Article PubModel="Electronic">
        <ArticleTitle>A meta-analysis of treatment outcomes</ArticleTitle>
        <AuthorList>
          <Author>
            <LastName>Author</LastName>
            <ForeName>Test</ForeName>
          </Author>
        </AuthorList>
        <Journal>
          <Title>Journal Name</Title>
        </Journal>
        <ArticleDate DateType="Electronic">
          <Year>2022</Year>
        </ArticleDate>
        <Abstract>
          <AbstractText>Meta-analysis showing pooled evidence from multiple studies.</AbstractText>
        </Abstract>
      </Article>
    </MedlineCitation>
  </PubmedArticle>
</PubmedArticleSet>`;

    let callCount = 0;
    (global.fetch as any).mockImplementation(() => {
      callCount++;
      return Promise.resolve({
        ok: true,
        text: () => Promise.resolve(callCount === 1 ? esearchXml : efetchXml)
      });
    });

    const searchParams: SearchParams = {
      searchTerms: ['treatment'],
      evidenceLevel: 'any',
      population: 'any',
      timeHorizon: 'any',
      studyDesign: 'any'
    };

    const results = await searchPubMed(searchParams);

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].evidenceLevel).toBe('meta-analysis');
  });
});
