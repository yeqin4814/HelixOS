// @vitest-environment jsdom

import React from 'react'
import '@testing-library/jest-dom/vitest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { DrugWatchlistPanel } from '@/components/features/safety/discovery/DrugWatchlistPanel'

describe('DrugWatchlistPanel', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.stubGlobal('fetch', vi.fn())
  })

  it('searches drug matches and adds a selected suggestion to the watchlist', async () => {
    const onProductAdded = vi.fn()

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          matches: [
            {
              id: 'openfda-1',
              name: 'Dupixent',
              activeIngredient: 'dupilumab',
              manufacturerName: 'Regeneron',
              source: 'openfda',
              alreadyMonitored: false,
            },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ product: { id: 'prod-1', name: 'Dupixent' } }),
      } as Response)

    render(
      <DrugWatchlistPanel
        products={[]}
        isPVAdmin={true}
        onProductAdded={onProductAdded}
      />,
    )

    fireEvent.change(screen.getByPlaceholderText(/search a drug to add to the watchlist/i), {
      target: { value: 'dupi' },
    })

    expect(await screen.findByText('Dupixent')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^add$/i }))

    await waitFor(() => {
      expect(fetch).toHaveBeenLastCalledWith('/api/safety/config', expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      }))
    })

    expect(onProductAdded).toHaveBeenCalledOnce()
  })

  it('marks already monitored matches as on watchlist', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        matches: [
          {
            id: 'prod-1',
            name: 'Cortegra',
            activeIngredient: 'cortegra',
            source: 'watchlist',
            alreadyMonitored: true,
          },
        ],
      }),
    } as Response)

    render(
      <DrugWatchlistPanel
        products={[{ id: 'prod-1', name: 'Cortegra', activeIngredient: 'cortegra', status: 'active' }]}
        isPVAdmin={true}
        onProductAdded={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByPlaceholderText(/search a drug to add to the watchlist/i), {
      target: { value: 'cort' },
    })

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/safety/drug-search?q=cort', expect.objectContaining({ credentials: 'include' }))
    })

    expect(screen.getByText(/no exact matches found/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^add$/i })).not.toBeInTheDocument()
  })
})