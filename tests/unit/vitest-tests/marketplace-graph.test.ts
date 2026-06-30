import { describe, it, expect, vi } from 'vitest';
import { AIMessage } from '@langchain/core/messages';

const { modelInvoke } = vi.hoisted(() => ({
    modelInvoke: vi.fn(),
}));

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('/Users/qin.ye/Documents/Projects/Helix/HelixOS/packages/core/agents/src/voltagent-config.ts', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: modelInvoke,
        }),
        logger: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        }
    };
});

vi.mock('@/packages/core/agents/src/marketplace/marketplace-tools', () => ({
    marketplaceTools: [
        {
            name: 'search_assets',
            description: 'Search for raw data assets in the marketplace catalog.',
            execute: vi.fn().mockResolvedValue([{ id: 'asset-1', title: 'Data Set A' }]),
        },
    ],
}));

vi.mock('../lib/services/marketplace-service', () => ({
    marketplaceService: {
        searchAssets: vi.fn().mockResolvedValue([{ id: 'asset-1', title: 'Data Set A' }])
    }
}));


import { MarketplaceGraphState, runMarketplaceGraph } from "@/packages/core/agents/src/orchestration/marketplace-graph";

vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));


describe('MarketplaceGraph (Hardened v3)', () => {
    it('should initialize with MarketplaceGraphState properties', async () => {
        expect(MarketplaceGraphState).toBeDefined();
    });

    it('should complete the marketplace workflow for a request', async () => {
        modelInvoke
            .mockResolvedValueOnce(new AIMessage({ content: 'search_assets' }))
            .mockResolvedValueOnce(new AIMessage({ content: 'NONE' }));

        const result = await runMarketplaceGraph("find oncology datasets", "test-thread-market");
        
        expect(result.intent).toBe('direct_answer');
        expect(result.toolResults.length).toBeGreaterThan(0);
        expect(result.finalResponse).toContain('Marketplace concierge completed');
        expect(modelInvoke).toHaveBeenCalledTimes(2);
    }, 30000);
});
