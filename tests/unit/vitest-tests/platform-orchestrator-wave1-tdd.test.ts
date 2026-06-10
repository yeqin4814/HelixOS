import { describe, it, expect, vi, beforeEach } from 'vitest';

const { searchInvoke, registryInvoke, marketplaceInvoke } = vi.hoisted(() => ({
  searchInvoke: vi.fn(),
  registryInvoke: vi.fn(),
  marketplaceInvoke: vi.fn(),
}));

vi.mock('@/packages/core/agents/src/orchestration/search-graph', () => ({
  searchGraph: { invoke: searchInvoke },
}));

vi.mock('@/packages/core/agents/src/orchestration/registry-graph', () => ({
  registryGraph: { invoke: registryInvoke },
}));

vi.mock('@/packages/core/agents/src/orchestration/marketplace-graph', () => ({
  marketplaceGraph: { invoke: marketplaceInvoke },
}));

vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
  const actual = await importOriginal<any>();
  return {
    ...actual,
    logger: {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
    },
  };
});

import { searchPlatformOrchestrator } from '@/packages/core/agents/src/search/search-orchestrator';
import { registryPlatformOrchestrator } from '@/packages/core/agents/src/registry/registry-orchestrator';
import { marketplacePlatformOrchestrator } from '@/packages/core/agents/src/marketplace/marketplace-orchestrator';

describe('Platform Orchestrator Wave1 TDD', () => {
  beforeEach(() => {
    searchInvoke.mockReset();
    registryInvoke.mockReset();
    marketplaceInvoke.mockReset();

    searchInvoke.mockResolvedValue({
      intent: 'discovery',
      results: { crawler: { assets: 4 } },
      auditTrail: ['search-ok'],
      finalResponse: 'Search synthesis complete.',
    });

    registryInvoke.mockResolvedValue({
      intent: 'search',
      results: { status: 'Registry search successful' },
      models: [{ id: 'm-1', name: 'Model A' }],
      finalResponse: 'Registry search executed successfully.',
      auditTrail: ['registry-ok'],
    });

    marketplaceInvoke.mockResolvedValue({
      intent: 'asset-discovery',
      results: { assets: [{ id: 'a-1' }] },
      toolResults: [{ tool: 'search_assets' }],
      finalResponse: 'Marketplace insights ready.',
      auditTrail: ['market-ok'],
    });
  });

  it('routes Search through searchGraph and removes migration stub response', async () => {
    const result = await searchPlatformOrchestrator.generateText('Find diabetes datasets', { threadId: 't-search' });

    expect(searchInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = searchInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-search');
    expect(state.messages?.length).toBe(1);
    expect(result.text).toContain('Search synthesis complete');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });

  it('routes Registry through registryGraph and returns graph result', async () => {
    const result = await registryPlatformOrchestrator.generateText('Search certified oncology model', { threadId: 't-registry' });

    expect(registryInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = registryInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-registry');
    expect(state.messages?.length).toBe(1);
    expect(result.text).toContain('Registry search executed successfully');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });

  it('routes Marketplace through marketplaceGraph and returns synthesized response', async () => {
    const result = await marketplacePlatformOrchestrator.generateText('Find fit-for-purpose COPD claims assets', { threadId: 't-market' });

    expect(marketplaceInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = marketplaceInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-market');
    expect(state.request).toContain('COPD');
    expect(result.text).toContain('Marketplace insights ready');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });
});
