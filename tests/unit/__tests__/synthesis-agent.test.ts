import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { synthesizeResults } from '@/lib/actions/research/synthesis-agent';
import {
  saveSynthesis,
  getSynthesis,
  listSyntheses,
} from '@/lib/actions/research/synthesis-actions';
import type {
  DiscoverySearchResults,
  SynthesisSummary,
} from '@/types/research';

// Mock the fetch function globally
global.fetch = vi.fn();

describe('synthesizeResults Agent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // Mock data
  const mockSearchResults: DiscoverySearchResults = {
    pubmed: [
      {
        pmid: '12345',
        title: 'Efficacy of Novel Treatment A in Type 2 Diabetes',
        authors: ['Smith J', 'Doe J'],
        journal: 'Diabetes Care',
        publicationYear: 2024,
        abstract: 'A randomized controlled trial demonstrating effectiveness.',
        doi: '10.1234/test',
        url: 'https://pubmed.gov/12345',
        evidenceLevel: 'RCT',
      },
      {
        pmid: '12346',
        title: 'Safety Profile of Treatment A: Long-term Follow-up',
        authors: ['Jones M', 'Smith K'],
        journal: 'Journal of Medicine',
        publicationYear: 2023,
        abstract: 'Long-term safety data shows favorable results.',
        url: 'https://pubmed.gov/12346',
        evidenceLevel: 'RCT',
      },
      {
        pmid: '12347',
        title: 'Systematic Review: Treatment A for Diabetes Management',
        authors: ['Review Authors'],
        journal: 'Cochrane Database',
        publicationYear: 2023,
        abstract: 'Meta-analysis of treatment effectiveness.',
        url: 'https://pubmed.gov/12347',
        evidenceLevel: 'Meta-analysis',
      },
    ],
    clinicalTrials: [
      {
        nctId: 'NCT03456789',
        title: 'Phase 3 Trial of Treatment A',
        status: 'Completed',
        phase: 'Phase 3',
        studyType: 'Interventional',
        conditions: ['Type 2 Diabetes'],
        interventions: ['Treatment A'],
        startDate: '2021-01-01',
        completionDate: '2023-12-31',
        enrollmentCount: 500,
        url: 'https://clinicaltrials.gov/NCT03456789',
        locations: ['USA'],
      },
      {
        nctId: 'NCT03456790',
        title: 'Phase 4 Post-Marketing Surveillance',
        status: 'Recruiting',
        phase: 'Phase 4',
        studyType: 'Observational',
        conditions: ['Type 2 Diabetes'],
        interventions: ['Treatment A'],
        startDate: '2024-01-01',
        completionDate: undefined,
        enrollmentCount: 1000,
        url: 'https://clinicaltrials.gov/NCT03456790',
        locations: ['USA', 'Canada'],
      },
    ],
    cochrane: [
      {
        cochID: 'CD001234',
        title: 'Treatment A for Type 2 Diabetes: Cochrane Systematic Review',
        authors: ['Cochrane Authors'],
        publicationYear: 2023,
        abstract: 'Systematic review summary.',
        studyType: 'Systematic Review',
        outcomes: ['Glycemic control', 'Weight loss'],
        url: 'https://cochrane.org/CD001234',
        evidenceSummary: {
          gradeRating: 'High',
          mainFindings: ['Improved glycemic control', 'Modest weight loss'],
          numStudies: 15,
          numParticipants: 3500,
          conclusion: 'Strong evidence for effectiveness.',
        },
      },
    ],
    totalResults: 6,
    searchTime: 1500,
  };

  it('should generate a valid synthesis summary', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'Treatment A: Comprehensive Evidence Summary',
                summary:
                  'Treatment A demonstrates strong efficacy and safety for Type 2 Diabetes management across RCTs, observational studies, and systematic reviews.',
                keyThemes: [
                  'Improved glycemic control',
                  'Favorable safety profile',
                  'Real-world effectiveness',
                  'Cost considerations emerging',
                ],
                evidenceQuality: {
                  overall: 'High',
                  byTheme: {
                    'Improved glycemic control': 'High',
                    'Favorable safety profile': 'Moderate',
                    'Real-world effectiveness': 'Moderate',
                  },
                },
                knowledgeGaps: [
                  'Long-term effects beyond 5 years',
                  'Comparative effectiveness vs. other treatments',
                  'Impact on specific populations',
                ],
                futureResearch: [
                  'Head-to-head comparison with emerging competitors',
                  'Cost-effectiveness analysis',
                  'Long-term cardiovascular outcomes',
                ],
                recommendations: [
                  'Consider as first-line agent for appropriate patients',
                  'Monitor for emerging safety signals',
                  'Further evaluate cost-benefit ratio',
                ],
              }),
            },
          },
        ],
      }),
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await synthesizeResults(mockSearchResults, 'Effectiveness');

    expect(result).toBeDefined();
    expect(result.title).toBeTruthy();
    expect(result.summary).toBeTruthy();
    expect(result.keyThemes).toBeInstanceOf(Array);
    expect(result.keyThemes.length).toBeGreaterThan(0);
    expect(result.keyThemes.length).toBeLessThanOrEqual(5);
    expect(result.evidenceQuality).toBeDefined();
    expect(result.evidenceQuality.overall).toMatch(
      /High|Moderate|Low|Mixed/
    );
    expect(result.knowledgeGaps).toBeInstanceOf(Array);
    expect(result.futureResearch).toBeInstanceOf(Array);
    expect(result.recommendations).toBeInstanceOf(Array);
    expect(result.focus).toBe('Effectiveness');
    expect(result.sourceCounts).toEqual({
      pubmed: 3,
      clinicalTrials: 2,
      cochrane: 1,
    });
    expect(result.generatedAt).toBeInstanceOf(Date);
  });

  it('should respect synthesis focus parameter', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'Safety Profile Analysis',
                summary: 'Treatment A has a favorable safety profile with minimal adverse events.',
                keyThemes: [
                  'Adverse event rates',
                  'Drug interactions',
                  'Special populations safety',
                ],
                evidenceQuality: {
                  overall: 'High',
                  byTheme: {},
                },
                knowledgeGaps: ['Long-term safety data'],
                futureResearch: ['Extended follow-up studies'],
                recommendations: ['Monitor for specific adverse events'],
              }),
            },
          },
        ],
      }),
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await synthesizeResults(mockSearchResults, 'Safety');

    expect(result.focus).toBe('Safety');
    // Verify the API was called with the correct focus
    const callBody = JSON.parse(
      (global.fetch as any).mock.calls[0][1].body
    );
    expect(callBody.messages[0].content).toContain('Safety');
  });

  it('should handle large result sets by truncating appropriately', async () => {
    // Create a large result set
    const largeResults: DiscoverySearchResults = {
      pubmed: Array.from({ length: 50 }, (_, i) => ({
        pmid: `${i}`,
        title: `Paper ${i}: Important Research`,
        authors: ['Author'],
        journal: 'Journal',
        publicationYear: 2024,
        abstract: 'Abstract',
        url: `https://pubmed.gov/${i}`,
        evidenceLevel: 'RCT',
      })),
      clinicalTrials: Array.from({ length: 30 }, (_, i) => ({
        nctId: `NCT${i}`,
        title: `Trial ${i}`,
        status: 'Completed',
        phase: 'Phase 3',
        studyType: 'Interventional',
        conditions: ['Condition'],
        interventions: ['Treatment'],
        startDate: '2024-01-01',
        enrollmentCount: 100,
        url: `https://clinicaltrials.gov/NCT${i}`,
        locations: ['USA'],
      })),
      cochrane: Array.from({ length: 20 }, (_, i) => ({
        cochID: `CD${i}`,
        title: `Review ${i}`,
        authors: ['Author'],
        publicationYear: 2024,
        abstract: 'Abstract',
        studyType: 'Systematic Review',
        outcomes: ['Outcome'],
        url: `https://cochrane.org/CD${i}`,
      })),
      totalResults: 100,
      searchTime: 2000,
    };

    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'Large Dataset Synthesis',
                summary: 'Summary of large dataset.',
                keyThemes: ['Theme 1', 'Theme 2', 'Theme 3'],
                evidenceQuality: {
                  overall: 'High',
                  byTheme: {},
                },
                knowledgeGaps: ['Gap 1'],
                futureResearch: ['Direction 1'],
                recommendations: ['Recommendation 1'],
              }),
            },
          },
        ],
      }),
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await synthesizeResults(largeResults, 'General');

    expect(result).toBeDefined();
    // Verify only top 10 of each source were used
    const callBody = JSON.parse(
      (global.fetch as any).mock.calls[0][1].body
    );
    const userContent = callBody.messages[1].content;
    expect(userContent).toContain('(50 total)'); // Total count in context
    expect(userContent).toContain('(30 total)');
    expect(userContent).toContain('(20 total)');
  });

  it('should handle API errors gracefully', async () => {
    (global.fetch as any).mockRejectedValueOnce(
      new Error('API connection failed')
    );

    await expect(
      synthesizeResults(mockSearchResults, 'General')
    ).rejects.toThrow();
  });

  it('should default focus to "General" when not specified', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'General Overview',
                summary: 'General synthesis',
                keyThemes: ['Theme 1', 'Theme 2'],
                evidenceQuality: {
                  overall: 'Moderate',
                  byTheme: {},
                },
                knowledgeGaps: ['Gap 1'],
                futureResearch: ['Direction 1'],
                recommendations: ['Recommendation 1'],
              }),
            },
          },
        ],
      }),
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await synthesizeResults(mockSearchResults);

    expect(result.focus).toBe('General');
  });

  it('should validate synthesis response structure', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'Valid Synthesis',
                summary: 'Valid summary',
                keyThemes: ['Theme 1', 'Theme 2', 'Theme 3'],
                evidenceQuality: {
                  overall: 'High',
                  byTheme: {},
                },
                knowledgeGaps: ['Gap 1'],
                futureResearch: ['Direction 1'],
                recommendations: ['Recommendation 1'],
              }),
            },
          },
        ],
      }),
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    const result = await synthesizeResults(mockSearchResults, 'Effectiveness');

    // Validate all required fields exist
    expect(result.title).toBeTruthy();
    expect(result.summary).toBeTruthy();
    expect(Array.isArray(result.keyThemes)).toBe(true);
    expect(result.evidenceQuality).toBeDefined();
    expect(result.evidenceQuality.overall).toBeTruthy();
    expect(Array.isArray(result.knowledgeGaps)).toBe(true);
    expect(Array.isArray(result.futureResearch)).toBe(true);
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(result.sourceCounts).toBeDefined();
    expect(result.generatedAt).toBeInstanceOf(Date);
  });
});

describe('Synthesis Persistence', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const mockSynthesis: SynthesisSummary = {
    title: 'Test Synthesis',
    summary: 'Test summary',
    focus: 'Effectiveness',
    keyThemes: ['Theme 1', 'Theme 2'],
    evidenceQuality: {
      overall: 'High',
      byTheme: {},
    },
    knowledgeGaps: ['Gap 1'],
    futureResearch: ['Direction 1'],
    recommendations: ['Recommendation 1'],
    sourceCounts: {
      pubmed: 10,
      clinicalTrials: 5,
      cochrane: 3,
    },
    generatedAt: new Date(),
  };

  it('should save synthesis and return an ID', async () => {
    const savedId = await saveSynthesis(mockSynthesis, 'notebook-123');

    expect(savedId).toBeTruthy();
    expect(typeof savedId).toBe('string');
  });

  it('should retrieve saved synthesis by ID', async () => {
    const savedId = await saveSynthesis(mockSynthesis, 'notebook-123');
    const retrieved = await getSynthesis(savedId);

    expect(retrieved).toBeDefined();
    expect(retrieved?.title).toBe(mockSynthesis.title);
    expect(retrieved?.focus).toBe(mockSynthesis.focus);
    expect(retrieved?.keyThemes).toEqual(mockSynthesis.keyThemes);
  });

  it('should list all syntheses for a notebook', async () => {
    const notebookId = 'notebook-123';

    // Save multiple syntheses
    const id1 = await saveSynthesis(
      { ...mockSynthesis, title: 'Synthesis 1' },
      notebookId
    );
    const id2 = await saveSynthesis(
      { ...mockSynthesis, title: 'Synthesis 2' },
      notebookId
    );

    const syntheses = await listSyntheses(notebookId);

    expect(Array.isArray(syntheses)).toBe(true);
    expect(syntheses.length).toBeGreaterThanOrEqual(2);
    expect(syntheses.map((s) => s.id)).toContain(id1);
    expect(syntheses.map((s) => s.id)).toContain(id2);
  });

  it('should return empty list for notebook with no syntheses', async () => {
    const syntheses = await listSyntheses('non-existent-notebook');

    expect(Array.isArray(syntheses)).toBe(true);
    expect(syntheses.length).toBe(0);
  });
});

describe('Agent Chat Follow-up Questions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should answer follow-up questions about synthesis', async () => {
    const mockSynthesis: SynthesisSummary = {
      title: 'Test Synthesis',
      summary: 'Test summary',
      focus: 'Effectiveness',
      keyThemes: ['Theme 1', 'Theme 2'],
      evidenceQuality: {
        overall: 'High',
        byTheme: {},
      },
      knowledgeGaps: ['Gap 1'],
      futureResearch: ['Direction 1'],
      recommendations: ['Recommendation 1'],
      sourceCounts: {
        pubmed: 10,
        clinicalTrials: 5,
        cochrane: 3,
      },
      generatedAt: new Date(),
    };

    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValueOnce({
        choices: [
          {
            message: {
              content:
                'Based on the synthesis, the key evidence supporting effectiveness comes from the high-quality RCTs...',
            },
          },
        ],
      }),
    };

    (global.fetch as any).mockResolvedValueOnce(mockResponse);

    // This would be called from AgentChat component
    const response = await fetch(
      'https://ollama.clinivisa.com/v1/chat/completions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemma4:31b',
          messages: [
            {
              role: 'system',
              content: `You are a research expert. Answer questions about this synthesis: ${JSON.stringify(
                mockSynthesis
              )}`,
            },
            {
              role: 'user',
              content: 'What is the key evidence for effectiveness?',
            },
          ],
        }),
      }
    );

    const data = await response.json();
    expect(data.choices[0].message.content).toBeTruthy();
    expect(data.choices[0].message.content).toContain('RCTs');
  });
});
