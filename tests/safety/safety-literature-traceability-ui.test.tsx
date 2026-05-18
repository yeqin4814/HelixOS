// @vitest-environment jsdom

import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'

const mockReplace = vi.fn()
const mockSearchParams = new URLSearchParams('tab=review')

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/safety',
}))

vi.mock('@copilotkit/react-core/v2', () => ({
  CopilotKit: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAgent: () => ({
    agent: {
      isRunning: false,
      state: null,
    },
  }),
  useHumanInTheLoop: () => null,
  useFrontendTool: () => null,
  useRenderTool: () => null,
}))

vi.mock('@copilotkit/react-core', () => ({
  useCopilotChat: () => ({
    appendMessage: vi.fn(async () => undefined),
  }),
}))

vi.mock('@copilotkit/runtime-client-gql', () => ({
  TextMessage: class TextMessage {
    role: string
    content: string

    constructor({ role, content }: { role: string; content: string }) {
      this.role = role
      this.content = content
    }
  },
  MessageRole: {
    User: 'user',
  },
}))

import { SafetyWorkspace } from '@/components/features/safety/layout/SafetyWorkspace'

vi.mock('framer-motion', () => ({
  motion: {
    button: ({ children, ...props }: React.ComponentProps<'button'>) => <button {...props}>{children}</button>,
    div: ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div>,
  },
}))

describe('Safety literature traceability UI', () => {
  beforeEach(() => {
    mockReplace.mockReset()
    mockSearchParams.set('tab', 'review')
    window.localStorage.clear()
    vi.restoreAllMocks()

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        const normalizedUrl = url.toLowerCase()

        if (normalizedUrl.endsWith('/api/safety/signals') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({
              signals: [
                {
                  id: 'sig-2426',
                  productId: 'prod-1',
                  productName: 'Cortegra',
                  eventId: 'evt-1',
                  eventName: 'Hepatotoxicity',
                  state: 'candidate',
                  assignedToUser: null,
                  sourceVersionId: 'sv-1',
                  sourceVersion: 'FAERS-2026-Q2-v3',
                  sourcePeriod: '2026-04-01 to 2026-04-30',
                  confidence: 0.82,
                  faeers_count: 12,
                  literature_count: 3,
                  notes: 'Fresh candidate awaiting curated reviewer action.',
                  updatedAt: '2026-05-05T12:00:00.000Z',
                },
              ],
            }),
          }
        }

        if (normalizedUrl.includes('/api/safety/signals/sig-2426/literature') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              links: [
                {
                  id: 'lit-helix-1',
                  title: 'Cortegra liver injury case review',
                  pubmedId: '40123456',
                  pmcId: 'PMC1234567',
                  relevanceScore: 0.94,
                  status: 'pending',
                },
              ],
            }),
          }
        }

        if (normalizedUrl.includes('/api/safety/signals/sig-2426/literature/lit-helix-1') && init?.method === 'PATCH') {
          return {
            ok: true,
            json: async () => ({
              link: {
                id: 'lit-helix-1',
                status: 'accepted',
              },
            }),
          }
        }

        if (normalizedUrl.includes('/api/safety/signals/sig-2426/summary-draft') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              reviewerRationale: 'Reviewer requests pulmonology consult before escalation.',
              draft: {
                text: 'A FAERS reporting signal remains under review for Cortegra and hepatotoxicity [1]. Accepted literature includes Cortegra liver injury case review [2].',
                citations: [
                  { id: 'source-version:sv-1', sourceType: 'import_batch', label: 'FAERS-2026-Q2-v3' },
                  { id: 'lit-helix-1', sourceType: 'literature', label: 'Cortegra liver injury case review' },
                ],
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
  })

  it('fetches linked literature, supports reviewer triage, and renders citation-backed AI draft content in the detail panel', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))

    const signalDetailSection = screen.getByText(/signal detail/i).closest('section')
    expect(signalDetailSection).toBeTruthy()
    const signalDetail = within(signalDetailSection as HTMLElement)

    fireEvent.click(signalDetail.getByRole('button', { name: /refresh literature/i }))
    await waitFor(() => {
      expect(screen.getAllByText(/Cortegra liver injury case review/i).length).toBeGreaterThan(0)
      expect(screen.getByText(/PMID 40123456/i)).toBeTruthy()
    })

    fireEvent.click(signalDetail.getByRole('button', { name: /accept literature cortegra liver injury case review/i }))
    await waitFor(() => {
      expect(screen.getByText(/^accepted$/i)).toBeTruthy()
    })

    fireEvent.click(signalDetail.getByRole('button', { name: /generate ai draft/i }))
    await waitFor(() => {
      expect(screen.getByText(/Evidence trace/i)).toBeTruthy()
      expect(screen.getByText(/FAERS reporting signal remains under review/i)).toBeTruthy()
      expect(screen.getAllByText(/Reviewer requests pulmonology consult before escalation./i).length).toBeGreaterThan(0)
      expect(screen.getAllByText(/Cortegra liver injury case review/i).length).toBeGreaterThan(0)
    })
  })
})