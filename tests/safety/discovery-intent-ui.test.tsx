// @vitest-environment jsdom

import React from 'react'
import '@testing-library/jest-dom/vitest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

vi.mock('@/components/features/safety/discovery/DrugWatchlistPanel', () => ({
  DrugWatchlistPanel: () => <div data-testid="drug-watchlist-panel">Watchlist panel</div>,
}))

vi.mock('@/components/features/safety/discovery/WatchlistScanPanel', () => ({
  WatchlistScanPanel: () => <div data-testid="watchlist-scan-panel">Scan panel</div>,
}))

import { DiscoveryTab } from '@/components/features/safety/discovery/DiscoveryTab'
import { type SafetySignalDisplay } from '@/components/features/safety/types'

const signal: SafetySignalDisplay = {
  id: 'SIG-2426',
  product: 'Dupixent',
  event: 'Conjunctivitis',
  state: 'candidate',
  assignee: 'Unassigned',
  sourceVersion: 'FAERS-2026-Q2-v3',
  sourcePeriod: '2026 Q2',
  priority: 'high',
  disproportionalityLabel: 'PRR',
  disproportionalityValue: '2.1',
  literatureCount: 2,
  lastRefresh: '1h ago',
  summary: 'Fresh candidate awaiting review.',
  evidence: [],
  timeline: [],
}

describe('Discovery intent composer UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Comparative review across Dupixent using internal cases, FAERS, literature.',
              analyticalMethod: 'comparative-review',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab' }],
              suggestedPrompts: ['Compare Dupixent with priority comparator.'],
              suggestedIntents: [
                { title: 'Compare Dupixent with priority comparator.', subtitle: 'Comparative review' },
              ],
              confidence: 'high',
            },
          }),
        }
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            result: {
              kind: 'drug-research',
              runLabel: 'Signals Agent: Comparative review',
              summary: 'Queried FAERS signal metrics and literature for Dupixent. Emerging FAERS signals: CONJUNCTIVITIS (PRR 3.2, ROR 3.8), EOSINOPHILIA (PRR 2.4, ROR 2.7).',
              actions: [
                { id: 'faers', title: 'Queried FAERS', detail: 'Emerging FAERS signals: CONJUNCTIVITIS (PRR 3.2, ROR 3.8), EOSINOPHILIA (PRR 2.4, ROR 2.7).' },
                { id: 'literature', title: 'Queried literature', detail: 'PubMed returned 12 relevant records.' },
              ],
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))
  })

  it('shows rolling ghost intent suggestions before typing into Discovery', async () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    const composer = screen.getByLabelText(/research query/i) as HTMLTextAreaElement
    expect(composer.value).toBe('')

    expect(await screen.findByText(/compare/i, {}, { timeout: 2000 })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /refine scope/i })).toBeInTheDocument()
    expect(screen.queryByLabelText(/faers window start/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /serious only/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /extract data/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/suggested intents/i)).not.toBeInTheDocument()
  })

  it('reveals advanced discovery scope controls only after refine scope is opened', async () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    expect(screen.queryByLabelText(/faers window start/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /refine scope/i }))

    expect(screen.getByLabelText(/faers window start/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/faers window end/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /serious only/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /open options/i }))

    expect(screen.getByRole('button', { name: /toggle extended thinking/i })).toBeInTheDocument()
  })

  it('hides empty continuation sections when there is no resumable work yet', async () => {
    render(
      <DiscoveryTab
        signals={[]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[]}
      />,
    )

    expect(screen.getByLabelText(/research query/i)).toBeInTheDocument()
    expect(screen.queryByText(/jump back in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/suggested based on your work/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/no recent work yet/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/suggestions will appear after the next scan/i)).not.toBeInTheDocument()
  })

  it('switches to the selected review or report zone only after the user commits from the launcher', async () => {
    const onOpenZone = vi.fn()
    const onSelectSignal = vi.fn()

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={onSelectSignal}
        onOpenZone={onOpenZone}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^report$/i }))
    fireEvent.click(screen.getByLabelText(/submit/i))

    expect(onSelectSignal).toHaveBeenCalledWith('SIG-2426')
    expect(onOpenZone).toHaveBeenCalledWith('reports')
  })

  it('shows inline Discovery intent suggestions without a separate plan panel', async () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    const composer = screen.getByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })

    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeInTheDocument()
    expect(screen.queryByText(/suggested intents/i)).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /compare dupixent with priority comparator/i }).length).toBeGreaterThan(0)
    expect(screen.queryByText(/signals agent plan/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(screen.getByText(/signals agent: comparative review/i)).toBeInTheDocument()
      expect(screen.getAllByText(/emerging faers signals: conjunctivitis/i).length).toBeGreaterThan(0)
    })

    expect(screen.getAllByText(/queried faers/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/queried literature/i).length).toBeGreaterThan(0)
  })

  it('routes Discovery submit into a caller-provided case launcher when available', async () => {
    const onSubmitDiscoveryQuery = vi.fn()

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        onSubmitDiscoveryQuery={onSubmitDiscoveryQuery}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    const composer = screen.getByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })

    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/submit/i))

    expect(onSubmitDiscoveryQuery).toHaveBeenCalledWith('Compare Dupixent for emerging signals')
    expect(screen.queryByText(/signals agent: comparative review/i)).not.toBeInTheDocument()

    const fetchCalls = vi.mocked(fetch).mock.calls.map(([input]) => String(input))
    expect(fetchCalls.filter((url) => url.includes('/api/safety/discovery-command'))).toHaveLength(0)
  })

  it('keeps plain drug-name queries in direct scan mode until the user runs the search', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        throw new Error(`Intent inference should not run for direct drug scans: ${url}`)
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        const body = JSON.parse(String(init?.body ?? '{}')) as { query?: string }
        if (body.query === 'Spironolactone') {
          return {
            ok: true,
            json: async () => ({
              result: {
                kind: 'drug-research',
                runLabel: 'Signals Agent: Spironolactone research summary',
                summary: 'Queried FAERS signal metrics and literature for Spironolactone. Emerging FAERS signals: HYPERKALAEMIA (PRR 4.8, ROR 5.3). Add it to the watchlist if this signal deserves ongoing monitoring.',
                product: { name: 'Spironolactone', activeIngredient: 'spironolactone' },
                canAddToWatchlist: true,
                actions: [
                  { id: 'faers', title: 'Queried FAERS', detail: 'Emerging FAERS signals: HYPERKALAEMIA (PRR 4.8, ROR 5.3).' },
                  { id: 'literature', title: 'Queried literature', detail: 'PubMed returned 12 relevant records.' },
                ],
              },
            }),
          }
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Spironolactone' },
    })

    expect(screen.queryByText(/workflow context/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/recommended next move/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/secondary moves/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add to watchlist/i })).toBeInTheDocument()
      expect(screen.getByText(/signals agent: spironolactone research summary/i)).toBeInTheDocument()
    })
  })

  it('shows one primary next move and reveals secondary options only when asked', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Comparative review across Dupixent using internal cases, FAERS, literature.',
              analyticalMethod: 'comparative-review',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab' }],
              suggestedPrompts: ['Compare Dupixent with priority comparator.'],
              suggestedIntents: [
                { title: 'Pull literature support', subtitle: 'Primary next move' },
                { title: 'Inspect FAERS cluster', subtitle: 'Secondary move' },
                { title: 'Keep monitoring this product', subtitle: 'Secondary move' },
                { title: 'Draft reviewer rationale', subtitle: 'Should be hidden' },
              ],
              confidence: 'high',
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Compare Dupixent for emerging signals' },
    })

    expect(await screen.findByText(/recommended next move/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /pull literature support/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /more options/i })).toBeInTheDocument()
    expect(screen.queryByText(/secondary moves/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /inspect faers cluster/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /keep monitoring this product/i })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /more options/i }))

    expect(screen.getByText(/secondary moves/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /inspect faers cluster/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /keep monitoring this product/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /draft reviewer rationale/i })).not.toBeInTheDocument()
  })

  it('shows inline interpreted-query guidance without the deprecated workflow context panel', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Comparative review across Dupixent using internal cases, FAERS, literature.',
              analyticalMethod: 'comparative-review',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab' }],
              suggestedPrompts: ['Compare Dupixent with priority comparator.'],
              suggestedIntents: [
                { title: 'Pull literature support', subtitle: 'Primary next move' },
                { title: 'Inspect FAERS cluster', subtitle: 'Secondary move' },
              ],
              confidence: 'high',
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Compare Dupixent for emerging signals' },
    })

    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeInTheDocument()
    expect(screen.queryByText(/workflow context/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/^mode$/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/source scope/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/recommended move/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(/pull literature support/i).length).toBeGreaterThan(0)
  })

  it('keeps discovery execution feedback inline after search execution starts', async () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Compare Dupixent for emerging signals' },
    })

    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(screen.getByText(/signals agent: comparative review/i)).toBeInTheDocument()
    })

    expect(screen.queryByText(/workflow context/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/case mode/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(/queried faers/i).length).toBeGreaterThan(0)
  })

  it('submits the current discovery search when the user presses Enter in the search box', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        throw new Error(`Intent inference should not run for direct drug scans: ${url}`)
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            result: {
              kind: 'drug-research',
              runLabel: 'Signals Agent: Spironolactone research summary',
              summary: 'Queried FAERS signal metrics and literature for Spironolactone.',
              actions: [
                { id: 'faers', title: 'Queried FAERS', detail: 'Emerging FAERS signals detected.' },
              ],
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    const composer = screen.getByLabelText(/research query/i)
    fireEvent.change(composer, {
      target: { value: 'Spironolactone' },
    })
    fireEvent.keyDown(composer, { key: 'Enter', code: 'Enter', charCode: 13 })

    await waitFor(() => {
      expect(screen.getByText(/signals agent: spironolactone research summary/i)).toBeInTheDocument()
    })
  })

  it('adds a drug to the watchlist when the Discovery command asks for it explicitly', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Watchlist add command for Spironolactone.',
              analyticalMethod: 'signal-surveillance',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [],
              suggestedPrompts: ['Add Spironolactone to watch list.'],
              suggestedIntents: [{ title: 'Add Spironolactone to watch list.', subtitle: 'Watchlist command' }],
              confidence: 'high',
            },
          }),
        }
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            result: {
              kind: 'watchlist-add',
              runLabel: 'Watchlist updated',
              summary: 'Spironolactone was added to the watchlist and is now ready for Discovery scans.',
              product: { id: 'prod-spironolactone', name: 'Spironolactone', activeIngredient: 'spironolactone' },
              actions: [{ id: 'watchlist-add', title: 'Added to watchlist', detail: 'Spironolactone is now an active monitored product.' }],
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    const onProductAdded = vi.fn()

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        onProductAdded={onProductAdded}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Add Spironolactone to watch list' },
    })
    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(screen.getByText(/watchlist updated/i)).toBeInTheDocument()
      expect(screen.getByText(/spironolactone was added to the watchlist/i)).toBeInTheDocument()
    })

    expect(onProductAdded).toHaveBeenCalled()
  })

  it('opens the review zone with the latest signal summary when the searched drug is already on the watchlist', async () => {
    const onSelectSignal = vi.fn()

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Review Dupixent activity already on the watchlist.',
              analyticalMethod: 'comparative-review',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab' }],
              suggestedPrompts: ['Review Dupixent.'],
              suggestedIntents: [{ title: 'Review Dupixent.', subtitle: 'Review zone' }],
              confidence: 'high',
            },
          }),
        }
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            result: {
              kind: 'watchlist-review',
              runLabel: 'Review zone: Dupixent',
              summary: 'Dupixent is already on the watchlist. Opening the latest review summary for this monitored drug.',
              product: { id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab' },
              actions: [{ id: 'review-zone', title: 'Open review zone', detail: 'Resume the latest reviewable signal for Dupixent.' }],
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={onSelectSignal}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Dupixent' },
    })
    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(screen.getByText(/fresh candidate awaiting review/i)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /open options/i }))

    expect(screen.getByRole('button', { name: /select output type: review/i })).toBeInTheDocument()

    expect(onSelectSignal).toHaveBeenCalledWith('SIG-2426')
  })

  it('shows inline add-to-watchlist when a searched drug is not yet monitored', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Research Spironolactone before adding it to the watchlist.',
              analyticalMethod: 'signal-surveillance',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [],
              suggestedPrompts: ['Research Spironolactone.'],
              suggestedIntents: [{ title: 'Research Spironolactone.', subtitle: 'Drug research' }],
              confidence: 'high',
            },
          }),
        }
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        const body = JSON.parse(String(init?.body ?? '{}')) as { query?: string }
        if (body.query === 'Spironolactone') {
          return {
            ok: true,
            json: async () => ({
              result: {
                kind: 'drug-research',
                runLabel: 'Signals Agent: Spironolactone research summary',
                summary: 'Queried FAERS signal metrics and literature for Spironolactone. Emerging FAERS signals: HYPERKALAEMIA (PRR 4.8, ROR 5.3). Add it to the watchlist if this signal deserves ongoing monitoring.',
                product: { name: 'Spironolactone', activeIngredient: 'spironolactone' },
                canAddToWatchlist: true,
                actions: [
                  { id: 'faers', title: 'Queried FAERS', detail: 'Emerging FAERS signals: HYPERKALAEMIA (PRR 4.8, ROR 5.3).' },
                  { id: 'literature', title: 'Queried literature', detail: 'PubMed returned 12 relevant records.' },
                ],
              },
            }),
          }
        }

        if (body.query === 'Add Spironolactone to watch list') {
          return {
            ok: true,
            json: async () => ({
              result: {
                kind: 'watchlist-add',
                runLabel: 'Watchlist updated',
                summary: 'Spironolactone was added to the watchlist and is now ready for Discovery scans.',
                product: { id: 'prod-spironolactone', name: 'Spironolactone', activeIngredient: 'spironolactone' },
                actions: [{ id: 'watchlist-add', title: 'Added to watchlist', detail: 'Spironolactone is now an active monitored product.' }],
              },
            }),
          }
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    const onProductAdded = vi.fn()

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        onProductAdded={onProductAdded}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Spironolactone' },
    })
    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add to watchlist/i })).toBeInTheDocument()
      expect(screen.getByText(/signals agent: spironolactone research summary/i)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /add to watchlist/i }))

    await waitFor(() => {
      expect(screen.getByText(/watchlist updated/i)).toBeInTheDocument()
    })

    expect(onProductAdded).toHaveBeenCalled()
  })

  it('passes FAERS date range and serious-only filters through the discovery command', async () => {
    const commandBodies: Array<Record<string, unknown>> = []

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: true,
          json: async () => ({
            intent: {
              summary: 'Research Spironolactone with FAERS filters.',
              analyticalMethod: 'signal-surveillance',
              sources: ['internal-cases', 'faers', 'literature'],
              targetProducts: [],
              suggestedPrompts: ['Research Spironolactone.'],
              suggestedIntents: [{ title: 'Research Spironolactone.', subtitle: 'Drug research' }],
              confidence: 'high',
            },
          }),
        }
      }

      if (url.endsWith('/api/safety/discovery-command') && init?.method === 'POST') {
        const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        commandBodies.push(body)

        return {
          ok: true,
          json: async () => ({
            result: {
              kind: 'drug-research',
              runLabel: 'Signals Agent: Spironolactone research summary',
              summary: 'Queried FAERS signal metrics and literature for Spironolactone. Emerging FAERS signals: HYPERKALAEMIA (PRR 4.8, ROR 5.3).',
              product: { name: 'Spironolactone', activeIngredient: 'spironolactone' },
              canAddToWatchlist: true,
              actions: [
                { id: 'faers', title: 'Queried FAERS', detail: 'Emerging FAERS signals: HYPERKALAEMIA (PRR 4.8, ROR 5.3).' },
                { id: 'literature', title: 'Queried literature', detail: 'PubMed returned 12 relevant records.' },
              ],
            },
          }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Spironolactone' },
    })
    fireEvent.click(screen.getByRole('button', { name: /refine scope/i }))
    fireEvent.change(screen.getByLabelText(/faers window start/i), { target: { value: '2026-02-01' } })
    fireEvent.change(screen.getByLabelText(/faers window end/i), { target: { value: '2026-05-10' } })
    fireEvent.click(screen.getByRole('button', { name: /serious only/i }))
    fireEvent.click(screen.getByLabelText(/submit/i))

    await waitFor(() => {
      expect(commandBodies.length).toBeGreaterThan(0)
    })

    expect(commandBodies.at(-1)).toMatchObject({
      query: 'Spironolactone',
      faers: {
        dateFrom: '20260201',
        dateTo: '20260510',
        seriousOnly: true,
      },
    })
  })

  it('surfaces access issues inline instead of raw composer errors', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/safety/discovery-intent')) {
        return {
          ok: false,
          status: 403,
          json: async () => ({ error: 'Forbidden' }),
        }
      }

      throw new Error(`Unhandled request: ${url}`)
    }))

    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[{ id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', status: 'active' }]}
      />,
    )

    fireEvent.change(screen.getByLabelText(/research query/i), {
      target: { value: 'Compare Dupixent for emerging signals' },
    })

    expect(await screen.findByText(/access issue/i)).toBeInTheDocument()
    expect(screen.queryByText(/workflow context/i)).not.toBeInTheDocument()
    expect(screen.getByText(/suggested intents are unavailable for your current safety access/i)).toBeInTheDocument()
    expect(screen.queryByText(/^forbidden$/i)).not.toBeInTheDocument()
  })
})