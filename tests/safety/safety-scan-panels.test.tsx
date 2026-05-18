// @vitest-environment jsdom

import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { WatchlistScanPanel } from '@/components/features/safety/discovery/WatchlistScanPanel'

const PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Spironolactone',
    activeIngredient: 'SPIRONOLACTONE',
    status: 'active',
  },
]

describe('Safety scan panels', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('uses the import response contract to report created FAERS candidates in the watchlist scan flow', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)

        if (url.includes('/api/safety/faers-query')) {
          return {
            ok: true,
            json: async () => ({
              rows: [
                {
                  productId: 'prod-1',
                  eventId: 'evt-1',
                  eventName: 'Hyperkalaemia',
                  faersCount: 18,
                  confidence: 0.91,
                },
              ],
              productName: 'Spironolactone',
              matchedEventCount: 1,
            }),
          }
        }

        if (url.includes('/api/safety/imports') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              summary: {
                createdCount: 1,
                belowThresholdCount: 0,
                skippedDuplicateCount: 0,
              },
              import: {
                sourceVersion: 'FAERS-2026-02-to-2026-05-prod-1',
              },
            }),
          }
        }

        return {
          ok: false,
          json: async () => ({ error: 'Unhandled request' }),
        }
      }),
    )

    render(<WatchlistScanPanel products={PRODUCTS} onScanComplete={() => undefined} />)

    fireEvent.click(screen.getByRole('button', { name: /scan all active drugs now/i }))

    await waitFor(() => {
      expect(screen.getByText(/1 candidates imported/i)).toBeTruthy()
    })
  })

  it('surfaces PubMed article context and follow-up guidance during watchlist scans', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)

        if (url.includes('/api/safety/faers-query')) {
          return {
            ok: true,
            json: async () => ({
              rows: [
                {
                  productId: 'prod-1',
                  eventId: 'evt-1',
                  eventName: 'Acute Kidney Injury',
                  faersCount: 24,
                  confidence: 0.93,
                },
              ],
              matchedEventCount: 1,
            }),
          }
        }

        if (url.includes('/api/safety/pubmed-scan')) {
          return {
            ok: true,
            json: async () => ({
              matchedEventCount: 1,
              results: [
                {
                  productId: 'prod-1',
                  eventId: 'evt-1',
                  eventName: 'Acute Kidney Injury',
                  pubmedCount: 62,
                  sampleIds: ['40123456'],
                  confidence: 0.84,
                  summary: 'Recent literature links spironolactone exposure to acute kidney injury in case reports and retrospective cohorts.',
                  sampleLinks: [
                    {
                      pubmedId: '40123456',
                      title: 'Spironolactone-associated acute kidney injury: a case review',
                      journal: 'Drug Safety Review',
                      publicationDate: '2026-04-12',
                      url: 'https://pubmed.ncbi.nlm.nih.gov/40123456/',
                    },
                  ],
                  followUpSteps: [
                    'Open the leading PubMed abstract and confirm the patient phenotype matches the monitored event.',
                    'Refresh literature for the imported signal in Review to persist reviewer-traceable evidence.',
                  ],
                },
              ],
            }),
          }
        }

        if (url.includes('/api/safety/imports') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              summary: {
                createdCount: 1,
                belowThresholdCount: 0,
                skippedDuplicateCount: 0,
              },
            }),
          }
        }

        return {
          ok: false,
          json: async () => ({ error: 'Unhandled request' }),
        }
      }),
    )

    render(<WatchlistScanPanel products={PRODUCTS} onScanComplete={() => undefined} />)

    fireEvent.click(screen.getByRole('button', { name: /scan all active drugs now/i }))

    await waitFor(() => {
      expect(screen.getByText(/spironolactone-associated acute kidney injury: a case review/i)).toBeTruthy()
      expect(screen.getByText(/recent literature links spironolactone exposure to acute kidney injury/i)).toBeTruthy()
      expect(screen.getByText(/refresh literature for the imported signal in review/i)).toBeTruthy()
    })
  })

  it('can stage a returned PubMed finding into the review table workflow', async () => {
    const onStageReviewItem = vi.fn()

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)

        if (url.includes('/api/safety/faers-query')) {
          return {
            ok: true,
            json: async () => ({
              rows: [],
              matchedEventCount: 0,
            }),
          }
        }

        if (url.includes('/api/safety/pubmed-scan')) {
          return {
            ok: true,
            json: async () => ({
              matchedEventCount: 1,
              results: [
                {
                  productId: 'prod-1',
                  eventId: 'evt-1',
                  eventName: 'Acute Kidney Injury',
                  pubmedCount: 62,
                  sampleIds: ['40123456'],
                  confidence: 0.84,
                  summary: 'Recent literature links spironolactone exposure to acute kidney injury in case reports and retrospective cohorts.',
                  sampleLinks: [
                    {
                      pubmedId: '40123456',
                      title: 'Spironolactone-associated acute kidney injury: a case review',
                      journal: 'Drug Safety Review',
                      publicationDate: '2026-04-12',
                      url: 'https://pubmed.ncbi.nlm.nih.gov/40123456/',
                    },
                  ],
                  followUpSteps: [
                    'Open the leading PubMed abstract and confirm the patient phenotype matches the monitored event.',
                    'Refresh literature for the imported signal in Review to persist reviewer-traceable evidence.',
                  ],
                },
              ],
            }),
          }
        }

        if (url.includes('/api/safety/imports') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              summary: {
                createdCount: 0,
                belowThresholdCount: 0,
                skippedDuplicateCount: 0,
              },
            }),
          }
        }

        return {
          ok: false,
          json: async () => ({ error: 'Unhandled request' }),
        }
      }),
    )

    render(
      <WatchlistScanPanel
        products={PRODUCTS}
        onScanComplete={() => undefined}
        onStageReviewItem={onStageReviewItem}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /scan all active drugs now/i }))

    const addButtons = await screen.findAllByRole('button', { name: /add to review table/i })
    fireEvent.click(addButtons[0])

    await waitFor(() => {
      expect(onStageReviewItem).toHaveBeenCalledWith(
        expect.objectContaining({
          product: 'Spironolactone',
          event: 'Acute Kidney Injury',
          sourceType: 'pubmed',
          pubmedCount: 62,
        }),
      )
    })

    const progressRegion = screen.getByRole('region', { name: /scan progress/i })
    expect(progressRegion.className).toContain('xl:col-span-2')
  })
})