import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runLibrarianGraph } from './librarian-graph';
import * as semanticTools from '../semantic/tools';
import { generateText } from 'ai';

// Mock tools and AI
vi.mock('../semantic/tools', () => ({
    pubmedSearch: { execute: vi.fn() },
    searchClinicalTrials: { execute: vi.fn() },
}));

vi.mock('../tools/medical-mcp', () => ({
    medicalSearch: { execute: vi.fn() },
    getHealthStats: { execute: vi.fn() },
    getDrugDetailsByLabel: { execute: vi.fn() },
}));

vi.mock('ai', () => ({
    generateText: vi.fn(),
}));

describe('Librarian LangGraph', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should coordinate multi-hop discovery via StateGraph', async () => {
        const threadId = 'test-multi-hop';
        // --- HOP 1 ---
        (generateText as any).mockResolvedValueOnce({ text: 'pubmed, trials' });
        (semanticTools.pubmedSearch as any).execute.mockResolvedValueOnce([{ id: '1', title: 'Study 1' }]);
        (semanticTools.searchClinicalTrials as any).execute.mockResolvedValueOnce([{ id: 'C1', title: 'Trial 1' }]);
        (generateText as any).mockResolvedValueOnce({ text: 'Synthesis 1' });
        (generateText as any).mockResolvedValueOnce({ text: 'biomarker X gap' });

        // --- HOP 2 ---
        (generateText as any).mockResolvedValueOnce({ text: 'pubmed' });
        (semanticTools.pubmedSearch as any).execute.mockResolvedValueOnce([{ id: '2', title: 'Biomarker Study' }]);
        (generateText as any).mockResolvedValueOnce({ text: 'Final Synthesis including Biomarker' });
        (generateText as any).mockResolvedValueOnce({ text: 'NO_GAPS' });

        const result = await runLibrarianGraph('Aspirin Target Trial Emulation', threadId);

        expect(result.text).toBe('Final Synthesis including Biomarker');
        expect(result.state.literatureCount).toBe(2);
    });

    it('should handle single-source search (PubMed only)', async () => {
        const threadId = 'test-single-source';
        (generateText as any).mockResolvedValueOnce({ text: 'pubmed' });
        (semanticTools.pubmedSearch as any).execute.mockResolvedValueOnce([{ id: '1', title: 'Paper X' }]);
        (generateText as any).mockResolvedValueOnce({ text: 'Synthesis from PubMed only.' });
        (generateText as any).mockResolvedValueOnce({ text: 'NO_GAPS' });

        const result = await runLibrarianGraph('Single Search Query', threadId);

        expect(result.state.literatureCount).toBe(1);
        expect(result.state.trialsCount).toBe(0);
        expect(result.text).toBe('Synthesis from PubMed only.');
    });

    it('should trigger Deep Research for rare conditions', async () => {
        const threadId = 'test-deep-research';
        // 1. Planner chooses Deep Research
        (generateText as any).mockResolvedValueOnce({ text: 'medical_mcp' });
        
        // 2. Deep Research Node execution
        const medicalMcp = await import('../tools/medical-mcp');
        (medicalMcp.medicalSearch as any).execute.mockResolvedValueOnce({ result: 'Exhaustive report on rare disease mechanism...' });
        
        // 3. Synthesizer
        (generateText as any).mockResolvedValueOnce({ text: 'Final synthesis with deep report context.' });
        
        // 4. Gap Analysis
        (generateText as any).mockResolvedValueOnce({ text: 'NO_GAPS' });

        const result = await runLibrarianGraph('Ultra-rare genetic mutation study', threadId);

        expect(result.state.hasDeepReport).toBe(true);
        expect(result.text).toBe('Final synthesis with deep report context.');
    });
});
