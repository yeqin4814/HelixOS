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
import { ReviewValidateTab } from '@/components/features/safety/review/ReviewValidateTab'

async function waitForWorkspaceEffects() {
  await waitFor(() => {
    expect(screen.getByText(/manual cadence/i)).toBeTruthy()
    expect(screen.getByText(/no active pilot diagnostics/i)).toBeTruthy()
    expect(screen.getByText(/signal detail/i)).toBeTruthy()
  })
}

vi.mock('framer-motion', () => ({
  motion: {
    button: ({ children, ...props }: React.ComponentProps<'button'>) => <button {...props}>{children}</button>,
    div: ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div>,
  },
}))

describe('Safety queue review UI', () => {
  let detailSignalOverride: Record<string, unknown> | null
  let transitionRequests: Array<{ toState?: string; rationale?: string }>

  beforeEach(() => {
    mockReplace.mockReset()
    mockSearchParams.set('tab', 'review')
    window.localStorage.clear()
    vi.restoreAllMocks()
    detailSignalOverride = null
    transitionRequests = []

    const signal = {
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
      notes: 'Fresh candidate awaiting reviewer action.',
      updatedAt: '2026-05-05T12:00:00.000Z',
    }
    const secondSignal = {
      id: 'sig-3001',
      productId: 'prod-2',
      productName: 'Novera',
      eventId: 'evt-2',
      eventName: 'Arrhythmia',
      state: 'candidate',
      assignedToUser: null,
      sourceVersionId: 'sv-2',
      sourceVersion: 'FAERS-2026-Q1-v2',
      sourcePeriod: '2026-01-01 to 2026-01-31',
      confidence: 0.67,
      faeers_count: 7,
      literature_count: 1,
      notes: 'Older candidate retained for cross-period review.',
      updatedAt: '2026-04-15T12:00:00.000Z',
    }

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input).toLowerCase()

        if (url.endsWith('/api/safety/signals')) {
          return {
            ok: true,
            json: async () => ({
              signals: [signal, secondSignal],
            }),
          }
        }

        if (url.endsWith('/api/safety/signals/sig-2426') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({
              signal: {
                ...signal,
                ...(detailSignalOverride ?? {}),
              },
              transitions: [
                {
                  id: 'tr-1',
                  signalId: 'sig-2426',
                  fromState: 'candidate',
                  toState: 'candidate',
                  actor: 'reviewer-detail',
                  actorRole: 'pv_reviewer',
                  rationale: 'Detailed context available.',
                  createdAt: '2026-05-06T12:00:00.000Z',
                },
              ],
            }),
          }
        }

        if (url.endsWith('/api/safety/signals/sig-2426') && init?.method === 'PATCH') {
          const body = JSON.parse(String(init.body ?? '{}')) as {
            assignedToUser?: string | null
          }
          ;(signal as { assignedToUser: string | null }).assignedToUser = body.assignedToUser ?? null

          return {
            ok: true,
            json: async () => ({ signal, auditEvent: { id: 'audit-1' } }),
          }
        }

        if (url.endsWith('/api/safety/signals/sig-2426/transition') && init?.method === 'POST') {
          const body = JSON.parse(String(init.body ?? '{}')) as {
            toState?: 'in_review' | 'monitor' | 'confirmed' | 'closed'
            rationale?: string
          }
          transitionRequests.push(body)
          signal.state = body.toState ?? 'in_review'

          return {
            ok: true,
            json: async () => ({
              signal,
              transition: { id: 'tr-1', fromState: 'candidate', toState: body.toState ?? 'in_review' },
              auditEvent: { id: 'audit-2' },
            }),
          }
        }

        if (url.endsWith('/api/safety/signals/sig-2426/summary-draft') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              reviewerRationale: 'Drafted from the active review workspace.',
              draft: {
                text: 'Citation-backed safety narrative draft.',
                citations: [{ id: 'c-1', sourceType: 'literature', label: 'PMID 1001' }],
              },
            }),
          }
        }

        if (url.endsWith('/api/safety/signals/sig-2426/literature') && init?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              links: [
                {
                  id: 'lit-helix-1',
                  title: 'Signal-scoped evidence refresh result',
                  pubmedId: '1001',
                  pmcId: 'PMC1001',
                  relevanceScore: 4.7,
                  status: 'pending',
                },
              ],
            }),
          }
        }

        if (url.endsWith('/api/safety/config')) {
          return {
            ok: true,
            json: async () => ({
              products: [],
              events: [],
              rules: [],
            }),
          }
        }

        if (url.includes('/api/safety/faers-signals?')) {
          return {
            ok: true,
            json: async () => ({
              drug: 'Cortegra',
              totalReports: 120,
              dateFrom: '20260201',
              dateTo: '20260510',
              seriousOnly: false,
              signals: [
                {
                  reaction: 'HYPERKALAEMIA',
                  count: 20,
                  prr: 4.8,
                  ror: 5.3,
                  rorLower95: 3.4,
                  rorUpper95: 8.1,
                  ic025: 1.2,
                  fdrPValue: 0.002,
                  isSignal: true,
                  isStrongSignal: true,
                },
                {
                  reaction: 'RENAL IMPAIRMENT',
                  count: 12,
                  prr: 2.9,
                  ror: 3.4,
                  rorLower95: 2.1,
                  rorUpper95: 5.2,
                  ic025: 0.6,
                  fdrPValue: 0.01,
                  isSignal: true,
                  isStrongSignal: true,
                },
                {
                  reaction: 'ACUTE KIDNEY INJURY',
                  count: 10,
                  prr: 2.4,
                  ror: 2.8,
                  rorLower95: 1.8,
                  rorUpper95: 4.2,
                  ic025: 0.4,
                  fdrPValue: 0.02,
                  isSignal: true,
                  isStrongSignal: false,
                },
                {
                  reaction: 'ARRHYTHMIA',
                  count: 9,
                  prr: 2.1,
                  ror: 2.5,
                  rorLower95: 1.6,
                  rorUpper95: 3.7,
                  ic025: 0.3,
                  fdrPValue: 0.03,
                  isSignal: true,
                  isStrongSignal: false,
                },
                {
                  reaction: 'HYPOTENSION',
                  count: 8,
                  prr: 1.9,
                  ror: 2.2,
                  rorLower95: 1.4,
                  rorUpper95: 3.1,
                  ic025: 0.2,
                  fdrPValue: 0.04,
                  isSignal: true,
                  isStrongSignal: false,
                },
                {
                  reaction: 'PANCREATITIS',
                  count: 7,
                  prr: 1.7,
                  ror: 2.0,
                  rorLower95: 1.3,
                  rorUpper95: 2.8,
                  ic025: 0.1,
                  fdrPValue: 0.049,
                  isSignal: true,
                  isStrongSignal: false,
                },
              ],
            }),
          }
        }

        if (url.endsWith('/api/safety/diagnostics')) {
          return {
            ok: true,
            json: async () => ({
              failedImports: [],
              extractionFailures: [],
              citationGaps: [],
            }),
          }
        }

        if (url.includes('/api/safety/audit?signalid=')) {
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

  it('keeps the queue visible and detail open when moving a selected signal to in_review from the row', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    expect(screen.getByRole('heading', { name: /signals awaiting first-pass review/i })).toBeTruthy()
    expect(screen.getByText(/signal detail/i)).toBeTruthy()
    expect(screen.getAllByText(/Cortegra/i).length).toBeGreaterThan(0)

    await waitFor(() => {
      expect(screen.getAllByText(/in review/i).length).toBeGreaterThan(0)
    })
  })

  it('persists sticky filters for stage, assignee, and updated-from-import across remounts', async () => {
    const { unmount } = render(<SafetyWorkspace />)

    await waitForWorkspaceEffects()

    fireEvent.change(screen.getByLabelText(/review stage/i), { target: { value: 'candidate' } })
    fireEvent.change(screen.getByLabelText(/assignee/i), { target: { value: 'Unassigned' } })
    fireEvent.click(screen.getByRole('button', { name: /updated from import/i }))

    await waitFor(() => {
      expect(window.localStorage.getItem('safety-workspace-filters')).toContain('candidate')
    })

    unmount()
    render(<SafetyWorkspace />)

  await waitForWorkspaceEffects()

    expect((screen.getByLabelText(/review stage/i) as HTMLSelectElement).value).toBe('candidate')
    expect((screen.getByLabelText(/assignee/i) as HTMLSelectElement).value).toBe('Unassigned')
    expect(screen.getByRole('button', { name: /updated from import/i }).getAttribute('aria-pressed')).toBe('true')
  })

  it('filters the queue by event term and source period while preserving the active case context', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    await waitForWorkspaceEffects()

    fireEvent.change(screen.getByLabelText(/event term/i), { target: { value: 'Arrhythmia' } })
    fireEvent.change(screen.getByLabelText(/source period/i), { target: { value: '2026-01-01 to 2026-01-31' } })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /select signal sig-3001/i })).toBeTruthy()
      expect(screen.queryByRole('button', { name: /select signal sig-2426/i })).toBeNull()
    })

    expect(screen.getAllByText(/cortegra/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/signal detail/i)).toBeTruthy()
  })

  it('supports assign and unassign quick actions from the queue row', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))

    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    await waitFor(() => {
      expect(screen.getAllByText(/pv-reviewer-1/i).length).toBeGreaterThan(0)
    })

    fireEvent.click(screen.getByRole('button', { name: /unassign sig-2426/i }))
    await waitFor(() => {
      expect(screen.getAllByText(/unassigned/i).length).toBeGreaterThan(0)
    })
  })

  it('hydrates selected signal detail from the dedicated signal endpoint', async () => {
    detailSignalOverride = {
      assignedToUser: 'reviewer-detail',
      notes: 'Detailed signal context loaded from the dedicated endpoint.',
    }

    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))

    await waitFor(() => {
      expect(
        vi.mocked(fetch).mock.calls.some(
          ([input, init]) => String(input).endsWith('/api/safety/signals/sig-2426') && (!init?.method || init.method === 'GET'),
        ),
      ).toBe(true)
    })
  })

  it('shows recent detections in the review zone instead of Discovery', async () => {
    render(<SafetyWorkspace />)

    await waitForWorkspaceEffects()

    expect(screen.getByRole('heading', { name: /review evidence in one durable case workspace\./i })).toBeTruthy()
    expect(screen.getByText(/evidence workspace shell/i)).toBeTruthy()
    expect(screen.getByText(/recent detections/i)).toBeTruthy()
    expect(screen.getAllByText(/cortegra/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/older candidate retained for cross-period review\./i).length).toBeGreaterThan(0)
  })

  it('shows an active case workflow scaffold inside the review zone once a signal is selected', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))

    await waitFor(() => {
      expect(screen.getByText(/active case workflow/i)).toBeTruthy()
      expect(screen.getByText(/^ownership$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/^evidence readiness$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/^narrative readiness$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/needs action/i)).toBeTruthy()
    })
  })

  it('shows review readiness status for the active case and updates after draft generation', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    await waitFor(() => {
      expect(screen.getByText(/review readiness/i)).toBeTruthy()
      expect(screen.getByText(/blocking next move/i)).toBeTruthy()
      expect(screen.getByText(/^current state$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/^in review$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/^reviewer rationale$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getAllByText(/^missing$/i, { selector: 'p' }).length).toBeGreaterThan(0)
      expect(screen.getByText(/^transition readiness$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/rationale required/i)).toBeTruthy()
      expect(screen.getByText(/^latest action$/i, { selector: 'p' })).toBeTruthy()
      expect(screen.getByText(/moved to in review/i)).toBeTruthy()
    })

    const handoffPanel = await screen.findByRole('region', { name: /narrative handoff/i })
    fireEvent.click(within(handoffPanel).getByRole('button', { name: /^generate ai draft$/i }))

    await waitFor(() => {
      const readinessPanel = screen.getByRole('region', { name: /review readiness/i })
      expect(screen.getAllByText(/^present$/i, { selector: 'p' }).length).toBeGreaterThan(0)
      expect(screen.getByText(/ai draft generated/i)).toBeTruthy()
      expect(within(readinessPanel).getByText(/^rationale excerpt$/i, { selector: 'p' })).toBeTruthy()
      expect(within(readinessPanel).getByText(/drafted from the active review workspace\./i)).toBeTruthy()
      expect(screen.getByText(/ready for protected transitions/i)).toBeTruthy()
    })
  })

  it('can trigger AI draft generation from the review-zone handoff once a case is in review', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    const handoffPanel = await screen.findByRole('region', { name: /narrative handoff/i })
    const draftButton = within(handoffPanel).getByRole('button', { name: /^generate ai draft$/i })
    fireEvent.click(draftButton)

    await waitFor(() => {
      expect(
        vi.mocked(fetch).mock.calls.some(
          ([input, init]) => String(input).endsWith('/api/safety/signals/sig-2426/summary-draft') && init?.method === 'POST',
        ),
      ).toBe(true)
    })
  })

  it('can refresh literature from the review-zone handoff once a case is in review', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    const handoffPanel = await screen.findByRole('region', { name: /narrative handoff/i })
    const refreshButton = within(handoffPanel).getByRole('button', { name: /^refresh literature$/i })
    fireEvent.click(refreshButton)

    await waitFor(() => {
      expect(
        vi.mocked(fetch).mock.calls.some(
          ([input, init]) => String(input).endsWith('/api/safety/signals/sig-2426/literature') && init?.method === 'POST',
        ),
      ).toBe(true)
    })
  })

  it('shows the full ranked FAERS table with signal strength in the detail rail for the selected signal', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))

    await waitFor(() => {
      expect(screen.getByText(/faers signal scorecard/i)).toBeTruthy()
      expect(screen.getAllByText(/hyperkalaemia/i).length).toBeGreaterThan(0)
      expect(screen.getAllByText(/prr 4.8/i).length).toBeGreaterThan(0)
      expect(screen.getByText(/pancreatitis/i)).toBeTruthy()
      expect(screen.getAllByText(/strong signal/i).length).toBeGreaterThan(0)
      expect(screen.getByText(/fdr 0.002/i)).toBeTruthy()
    })
  })

  it('shows staged scan intake findings in the review workspace and supports open and clear actions', () => {
    const onOpenScanReviewItem = vi.fn()
    const onDismissScanReviewItem = vi.fn()

    render(
      <ReviewValidateTab
        signals={[]}
        selectedId={undefined}
        products={[]}
        events={[]}
        assignees={[]}
        sourcePeriods={[]}
        pipelineCounts={[]}
        scanReviewItems={[
          {
            id: 'scan-pubmed-1',
            productId: 'prod-1',
            product: 'Cortegra',
            eventId: 'evt-1',
            event: 'Hepatotoxicity',
            sourceType: 'pubmed',
            sourceLabel: 'PubMed literature scan',
            summary: 'Recent literature links Cortegra exposure to hepatotoxicity in case reports and retrospective cohorts.',
            confidence: 0.84,
            pubmedCount: 14,
            sampleLinks: [],
            followUpSteps: ['Refresh literature for the imported signal in Review to persist reviewer-traceable evidence.'],
            createdAt: '2026-05-12T00:00:00.000Z',
          },
        ]}
        importSummary={null}
        filters={{ updatedFromImportOnly: false }}
        onSelect={vi.fn()}
        onAssignToMe={vi.fn()}
        onUnassign={vi.fn()}
        onMoveToInReview={vi.fn()}
        onRefreshLiterature={vi.fn()}
        onGenerateAiDraft={vi.fn()}
        onOpenReports={vi.fn()}
        onOpenScanReviewItem={onOpenScanReviewItem}
        onDismissScanReviewItem={onDismissScanReviewItem}
        literatureLoading={false}
        onStateChange={vi.fn()}
        onProductChange={vi.fn()}
        onEventChange={vi.fn()}
        onAssigneeChange={vi.fn()}
        onSourcePeriodChange={vi.fn()}
        onUpdatedFromImportChange={vi.fn()}
      />,
    )

    const intakeRegion = screen.getByRole('region', { name: /scan intake/i })
    expect(within(intakeRegion).getByText(/returned pubmed and faers findings waiting for triage/i)).toBeTruthy()
    expect(within(intakeRegion).getByText(/cortegra \/ hepatotoxicity/i)).toBeTruthy()

    fireEvent.click(within(intakeRegion).getByRole('button', { name: /keep in review table/i }))
    expect(onOpenScanReviewItem).toHaveBeenCalledWith(expect.objectContaining({ id: 'scan-pubmed-1' }))

    fireEvent.click(within(intakeRegion).getByRole('button', { name: /clear/i }))
    expect(onDismissScanReviewItem).toHaveBeenCalledWith('scan-pubmed-1')
  })

  it('requires reviewer rationale before moving an in-review case into monitoring', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    await waitFor(() => {
      expect(screen.getAllByText(/in review/i).length).toBeGreaterThan(0)
    })

    const placeInMonitoringButton = await screen.findByRole('button', { name: /place in monitoring/i })
    fireEvent.click(placeInMonitoringButton)

    expect(screen.getByText(/decision will be recorded as pv-reviewer-1/i)).toBeTruthy()

    const confirmButton = screen.getByRole('button', { name: /confirm move to monitoring/i })
    expect(confirmButton).toHaveProperty('disabled', true)

    fireEvent.change(screen.getByLabelText(/reviewer rationale/i), {
      target: { value: 'Keep this case active until the next refresh confirms persistence.' },
    })

    expect(confirmButton).toHaveProperty('disabled', false)
    fireEvent.click(confirmButton)

    await waitFor(() => {
      expect(transitionRequests).toContainEqual({
        toState: 'monitor',
        rationale: 'Keep this case active until the next refresh confirms persistence.',
      })
    })
  })

  it('requires reviewer rationale before escalating an in-review case to confirmed', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    const escalateButton = await screen.findByRole('button', { name: /escalate to committee/i })
    fireEvent.click(escalateButton)

    const confirmButton = screen.getByRole('button', { name: /confirm escalation/i })
    expect(confirmButton).toHaveProperty('disabled', true)

    fireEvent.change(screen.getByLabelText(/reviewer rationale/i), {
      target: { value: 'Escalate this case because the evidence threshold is now met across FAERS and literature.' },
    })

    expect(confirmButton).toHaveProperty('disabled', false)
    fireEvent.click(confirmButton)

    await waitFor(() => {
      expect(transitionRequests).toContainEqual({
        toState: 'confirmed',
        rationale: 'Escalate this case because the evidence threshold is now met across FAERS and literature.',
      })
    })

    expect(screen.getAllByText(/^confirmed$/i, { selector: 'p' }).length).toBeGreaterThan(0)
    expect(screen.getByText(/escalate this case because the evidence threshold is now met across faers and literature\./i)).toBeTruthy()
    expect(screen.getAllByText(/pv-reviewer-1/i).length).toBeGreaterThan(0)
  })

  it('requires reviewer rationale before closing a monitored case', async () => {
    render(<SafetyWorkspace />)

    fireEvent.click(await screen.findByRole('button', { name: /select signal sig-2426/i }))
    fireEvent.click(screen.getByRole('button', { name: /assign sig-2426 to me/i }))
    fireEvent.click(screen.getByRole('button', { name: /move sig-2426 to in review/i }))

    fireEvent.click(await screen.findByRole('button', { name: /place in monitoring/i }))
    fireEvent.change(screen.getByLabelText(/reviewer rationale/i), {
      target: { value: 'Keep this case active until the next refresh confirms persistence.' },
    })
    fireEvent.click(screen.getByRole('button', { name: /confirm move to monitoring/i }))

    const closeButton = await screen.findByRole('button', { name: /close with rationale/i })
    fireEvent.click(closeButton)

    const confirmButton = screen.getByRole('button', { name: /confirm closure/i })
    expect(confirmButton).toHaveProperty('disabled', true)

    fireEvent.change(screen.getByLabelText(/reviewer rationale/i), {
      target: { value: 'Close this monitored case because the latest review cycle did not sustain a confirmable signal.' },
    })

    expect(confirmButton).toHaveProperty('disabled', false)
    fireEvent.click(confirmButton)

    await waitFor(() => {
      expect(transitionRequests).toContainEqual({
        toState: 'closed',
        rationale: 'Close this monitored case because the latest review cycle did not sustain a confirmable signal.',
      })
    })

    expect(screen.getAllByText(/^closed$/i, { selector: 'p' }).length).toBeGreaterThan(0)
    expect(screen.getByText(/close this monitored case because the latest review cycle did not sustain a confirmable signal\./i)).toBeTruthy()
  })

  it('does not show a mock-data badge in the live review workspace', async () => {
    render(<SafetyWorkspace />)

    await screen.findByRole('heading', { name: /signals awaiting first-pass review/i })

    expect(screen.queryByText(/dev preview .* mock data/i)).toBeNull()
  })
})