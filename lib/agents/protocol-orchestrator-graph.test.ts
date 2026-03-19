import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runProtocolOrchestrator } from './protocol-orchestrator-graph';
import * as agents from './evidence-agents';
import { runLibrarianGraph } from './discovery/librarian-graph';

// Mock Librarian sub-graph
vi.mock('./discovery/librarian-graph', () => ({
    runLibrarianGraph: vi.fn(),
}));

// Mock tools and AI
vi.mock('./evidence-agents', () => ({
    tteFrameworkTool: { execute: vi.fn() },
    scenarioTool: { execute: vi.fn() },
}));

describe('Protocol Orchestrator LangGraph', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should coordinate full flow: Librarian -> Researcher -> Architect', async () => {
        // 1. Mock Librarian: Returns evidence
        (runLibrarianGraph as any).mockResolvedValueOnce({
            text: 'Found some literature...',
            state: { literature: [{ id: '1' }], trials: [] }
        });

        // 2. Mock Researcher: Returns TTE Framework
        (agents.tteFrameworkTool as any).execute.mockResolvedValueOnce({
            studyName: 'Mock Study',
            population: 'Adults'
        });

        // 3. Mock Architect: Returns Scenarios
        (agents.scenarioTool as any).execute.mockResolvedValueOnce([
            { id: 'v1', name: 'Strict' },
            { id: 'v2', name: 'Pragmatic' }
        ]);

        // Run the graph
        const result = await runProtocolOrchestrator('Aspirin Test');
        const { finalState, summary } = result;

        // Assertions
        expect(finalState.literature.length).toBe(1);
        expect(finalState.tteFramework.studyName).toBe('Mock Study');
        expect(finalState.scenarios.length).toBe(2);
        
        expect(summary).toContain('Discovered 1 papers');
        expect(summary).toContain('Mock Study');
        expect(summary).toContain('generated 2 scenarios');
        
        // Ensure execution order
        expect(runLibrarianGraph).toHaveBeenCalledOnce();
        expect(agents.tteFrameworkTool.execute).toHaveBeenCalledOnce();
        expect(agents.scenarioTool.execute).toHaveBeenCalledOnce();
    });
});
