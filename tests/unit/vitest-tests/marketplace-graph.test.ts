import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Marketplace Concierge Synthesis' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({ intent: 'discovery' })
            })
        }),
        logger: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        }
    };
});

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
        const result = await runMarketplaceGraph("find oncology datasets", "test-thread-market");
        
        expect(result.intent).toBe('discovery');
        expect(result.assets.length).toBeGreaterThan(0);
        expect(result.finalResponse).toBeDefined();
    }, 30000);
});
