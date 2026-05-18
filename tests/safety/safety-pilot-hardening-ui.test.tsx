// @vitest-environment jsdom

import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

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

describe('Safety pilot hardening UI', () => {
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

        if (normalizedUrl.endsWith('/api/safety/config') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({
              products: [{ id: 'prod-1', name: 'Cortegra' }],
              events: [{ id: 'evt-1', meddraPreferredTerm: 'Hepatotoxicity' }],
              rules: [{ id: 'rule-1', cadence: 'weekly' }],
            }),
          }
        }

        if (normalizedUrl.endsWith('/api/safety/diagnostics') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({
              failedImports: [{ importId: 'imp-1', reason: '30 rows failed schema validation' }],
              extractionFailures: [{ signalId: 'SIG-2418', reason: 'Expected linked literature records but none were found.' }],
              citationGaps: [{ signalId: 'SIG-2426', reason: 'Literature count exceeds persisted citation coverage.' }],
            }),
          }
        }

        if (normalizedUrl.includes('/api/safety/signals/sig-2426/export') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              artifact: {
                id: 'exp-1',
                signalIds: ['SIG-2426'],
                exportFormat: 'PDF',
                exportedBy: 'reviewer-1',
                exportedAt: '2026-05-06T23:40:00.000Z',
                fileName: 'sig-2426-review-summary.pdf',
                storagePath: '/tmp/sig-2426-review-summary.pdf',
              },
              summary: {
                signalId: 'SIG-2426',
                product: 'Cortegra',
                event: 'Hepatotoxicity',
                sourceVersion: 'FAERS-2026-Q2-v3',
                state: 'candidate',
                rationale: 'Fresh candidate awaiting curated reviewer action.',
                exportTimestamp: '2026-05-06T23:40:00.000Z',
                metrics: [{ label: 'FAERS count', value: '9' }],
                citations: [{ id: 'lit-1', label: 'Drug induced liver injury review' }],
              },
            }),
          }
        }

        if (normalizedUrl.includes('/api/safety/audit?signalid=sig-2426')) {
          return {
            ok: true,
            json: async () => ({ events: [] }),
          }
        }

        return {
          ok: false,
          json: async () => ({ error: 'Unhandled request' }),
        }
      }),
    )
  })

  it('shows pilot-hardening config and diagnostics, generates export feedback, and preserves queue continuity', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))

    await waitFor(() => {
      expect(screen.getByText(/weekly cadence/i)).toBeTruthy()
      expect(screen.getByText(/30 rows failed schema validation/i)).toBeTruthy()
      expect(screen.getByText(/Literature count exceeds persisted citation coverage/i)).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: /generate pdf export/i }))

    await waitFor(() => {
      expect(screen.getAllByText(/sig-2426-review-summary.pdf/i).length).toBeGreaterThan(0)
      expect(screen.getAllByText(/export generated/i).length).toBeGreaterThan(0)
    })

    expect(screen.getByRole('heading', { name: /signals awaiting first-pass review/i })).toBeTruthy()
    expect(screen.getByText(/Signal detail/i)).toBeTruthy()
    expect(screen.getAllByText(/Cortegra/i).length).toBeGreaterThan(0)
  })
})