// @vitest-environment jsdom

import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'

const appendMessage = vi.fn()
let mockAgentState: Record<string, unknown> | null = null
let mockVisibleMessages: Array<{ id: string; role: string; content: string; parentMessageId?: string }> = []
let humanInLoopConfig: { render: (props: { args: Record<string, unknown>; status: string; respond?: (result: unknown) => Promise<void> }) => React.ReactNode } | null = null
let frontendToolConfig: { render: (props: { args: Record<string, unknown>; status: string }) => React.ReactNode } | null = null
let renderToolConfig: { render: (props: { name: string; parameters: Record<string, string>; status: string; result?: string }) => React.ReactNode } | null = null

vi.mock('@copilotkit/react-core/v2', () => ({
  CopilotKit: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAgent: () => ({
    agent: {
      isRunning: false,
      state: mockAgentState,
    },
  }),
  useHumanInTheLoop: (config: { render: (props: { args: Record<string, unknown>; status: string; respond?: (result: unknown) => Promise<void> }) => React.ReactNode }) => {
    humanInLoopConfig = config
    return null
  },
  useFrontendTool: (config: { render: (props: { args: Record<string, unknown>; status: string }) => React.ReactNode }) => {
    frontendToolConfig = config
    return null
  },
  useRenderTool: (config: { render: (props: { name: string; parameters: Record<string, string>; status: string; result?: string }) => React.ReactNode }) => {
    renderToolConfig = config
    return null
  },
}))

vi.mock('@copilotkit/react-core', () => ({
  useCopilotChat: () => ({
    appendMessage,
    visibleMessages: mockVisibleMessages,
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

vi.mock('framer-motion', () => ({
  motion: {
    button: ({ children, ...props }: React.ComponentProps<'button'>) => <button {...props}>{children}</button>,
    div: ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div>,
  },
}))

const mockSearchParams = new URLSearchParams('tab=discovery')

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/safety',
}))

import { SafetyWorkspace } from '@/components/features/safety/layout/SafetyWorkspace'

describe('Safety discovery shell UI', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
    appendMessage.mockReset()
    mockAgentState = null
    mockVisibleMessages = []
    humanInLoopConfig = null
    frontendToolConfig = null
    renderToolConfig = null
    mockSearchParams.set('tab', 'discovery')

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const normalizedUrl = String(input).toLowerCase()

        if (normalizedUrl.endsWith('/api/safety/signals') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({ signals: [] }),
          }
        }

        if (normalizedUrl.endsWith('/api/safety/config') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({
              products: [],
              events: [],
              rules: [],
            }),
          }
        }

        if (normalizedUrl.endsWith('/api/safety/diagnostics') && (!init?.method || init.method === 'GET')) {
          return {
            ok: true,
            json: async () => ({
              failedImports: [],
              extractionFailures: [],
              citationGaps: [],
            }),
          }
        }

        if (normalizedUrl.includes('/api/safety/discovery-intent')) {
          return {
            ok: true,
            json: async () => ({
              intent: {
                summary: 'Comparative review across Dupixent using internal cases, FAERS, and literature.',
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

        return {
          ok: true,
          json: async () => ({ events: [] }),
        }
      }),
    )
  })

  it('renders discovery as a launchpad without the shared shell command bar or canvas hero prompts', async () => {
    render(<SafetyWorkspace />)

    expect(await screen.findByRole('heading', { name: /workflows/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /tools/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /recents/i })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: /discovery/i }).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('button', { name: /review/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /report/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /chat with papers/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /extract data/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /refine scope/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /open options/i })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /open options/i }))

    expect(screen.getByRole('button', { name: /select output type: discovery/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /select template/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /toggle extended thinking/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /attach/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /submit/i })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /open command bar/i })).toBeNull()
    expect(screen.queryByText(/what do you need to know about this signal/i)).toBeNull()
    expect(screen.queryByRole('heading', { name: /start with a question\. let the workspace reveal only what the review needs next\./i })).toBeNull()
  })

  it('promotes a submitted discovery query into the working case surface', async () => {
    render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })

    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))

    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()
    expect(screen.getByText(/active question/i)).toBeTruthy()
    expect(screen.getAllByText(/compare dupixent for emerging signals/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ran analysis/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/sources considered/i)).toBeTruthy()
    expect(screen.getAllByText(/follow-up branches/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/research transcript/i)).toBeTruthy()
    expect(screen.getByText(/analysis 1/i)).toBeTruthy()
    expect(screen.getAllByText(/initial synthesis/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/process breadcrumbs/i)).toBeTruthy()
    expect(screen.getByText(/source objects/i)).toBeTruthy()
    expect(screen.getByText(/read context/i)).toBeTruthy()
    expect(screen.getAllByText(/active safety workspace context/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/evidence trace/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /narrow evidence/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /compare signals/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /draft summary/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /continue in safety agent/i })).toBeTruthy()
    expect(screen.getAllByText(/safety agent/i).length).toBeGreaterThan(0)
    expect(appendMessage).toHaveBeenCalledTimes(1)
    expect(appendMessage.mock.calls[0][0].content).toBe('Compare Dupixent for emerging signals')

    const fetchCalls = vi.mocked(fetch).mock.calls.map(([input]) => String(input))
    expect(fetchCalls.filter((url) => url.toLowerCase().includes('/api/safety/discovery-command'))).toHaveLength(0)
  })

  it('appends a new analysis block when a follow-up chip is launched from the active case', async () => {
    render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /narrow evidence/i }))

    expect(await screen.findByText(/reply 1/i)).toBeTruthy()
    expect(screen.getAllByText(/reply to analysis 1/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/narrow evidence/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/reused prior transcript/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/evidence trace/i).length).toBeGreaterThan(1)
    expect(appendMessage).toHaveBeenCalledTimes(2)
    expect(appendMessage.mock.calls[1][0].content).toMatch(/narrow compare dupixent for emerging signals/i)
  })

  it('hydrates the latest transcript block from live agent state when available', async () => {
    mockAgentState = {
      query: 'Live agent query for Dupixent review',
      insight: 'Live agent insight for the active safety case [1]. The newest transcript block should reflect actual agent state [2].',
      filters: ['State: candidate', 'Source: FAERS-2026-Q2-v3'],
      stepCounts: [
        { label: 'Search hits', value: '12' },
        { label: 'Evidence objects', value: '3' },
      ],
      completedSteps: ['detect', 'screen'],
      workflowStep: 'extract',
      stepDetail: 'Extracting evidence objects',
    }

    render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))

    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()
    expect(screen.getByText(/live query/i)).toBeTruthy()
    expect(screen.getByText(/live agent query for dupixent review/i)).toBeTruthy()
    expect(screen.getByText(/applied filters/i)).toBeTruthy()
    expect(screen.getByText(/state: candidate/i)).toBeTruthy()
    expect(screen.getByText(/source: faers-2026-q2-v3/i)).toBeTruthy()
    expect(screen.getAllByText(/search hits/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/^12$/i)).toBeTruthy()
    expect(screen.getAllByText(/extract/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/extracting evidence objects/i)).toBeTruthy()
    expect(screen.getByText(/live agent insight for the active safety case/i)).toBeTruthy()
  })

  it('appends real tool outputs to the working-case transcript', async () => {
    render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()
    expect(frontendToolConfig).toBeTruthy()
    expect(renderToolConfig).toBeTruthy()

    await act(async () => {
      render(
        <>{frontendToolConfig?.render({
          args: {
            content: 'Final assessment from the real push_assessment tool [1].',
            isFinal: true,
          },
          status: 'complete',
        })}</>,
        { container: document.createElement('div') },
      )
    })

    await act(async () => {
      render(
        <>{renderToolConfig?.render({
          name: 'extract_evidence',
          parameters: {
            studyTitle: 'Dupilumab safety review cohort',
            studyType: 'Retrospective cohort',
            finding: 'Observed signal attenuation after adjudication',
            confidence: 'high',
            sourceQuote: 'Attenuation persisted across adjudicated cases.',
          },
          status: 'complete',
          result: 'Evidence object captured',
        })}</>,
        { container: document.createElement('div') },
      )
    })

    expect(await screen.findByText(/3 analysis blocks/i)).toBeTruthy()
    expect(screen.getAllByText(/assessment ready/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/final assessment from the real push_assessment tool/i)).toBeTruthy()
    expect(screen.getAllByText(/safety agent pushed assessment/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/evidence extracted/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/dupilumab safety review cohort/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/attenuation persisted across adjudicated cases/i)).toBeTruthy()
  })

  it('appends real HITL screening checkpoints to the working-case transcript', async () => {
    render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()
    expect(humanInLoopConfig).toBeTruthy()

    await act(async () => {
      render(
        <>{humanInLoopConfig?.render({
          args: {
            title: 'Dupilumab case-control screening study',
            relevanceScore: 4.2,
            aiRecommendation: 'include',
            rationale: 'Population and event overlap the active Dupixent question.',
            pmid: '12345678',
          },
          status: 'Executing',
        })}</>,
        { container: document.createElement('div') },
      )
    })

    expect(await screen.findByText(/2 analysis blocks/i)).toBeTruthy()
    expect(screen.getAllByText(/literature screening/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/dupilumab case-control screening study/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/agent recommendation: include/i)).toBeTruthy()
    expect(screen.getByText(/waiting for reviewer decision/i)).toBeTruthy()
    expect(screen.getAllByText(/pmid 12345678/i).length).toBeGreaterThan(0)
  })

  it('appends visible chat messages from the command bar into the working-case transcript', async () => {
    const view = render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()

    mockVisibleMessages = [
      {
        id: 'msg-user-1',
        role: 'user',
        content: 'Focus only on conflicting respiratory evidence.',
      },
      {
        id: 'msg-assistant-1',
        role: 'assistant',
        content: 'Conflicting respiratory evidence centers on post-adjudication attenuation in the current cohort [1].',
      },
    ]

    view.rerender(<SafetyWorkspace />)

    expect(await screen.findByText(/3 analysis blocks/i)).toBeTruthy()
    expect(screen.getAllByText(/reviewer prompt/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/reviewer asked: focus only on conflicting respiratory evidence/i)).toBeTruthy()
    expect(screen.getAllByText(/agent response/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/conflicting respiratory evidence centers on post-adjudication attenuation/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/visible safety agent chat transcript/i).length).toBeGreaterThan(0)
  })

  it('parses structured provenance from assistant chat messages into transcript citations', async () => {
    const view = render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()

    mockVisibleMessages = [
      {
        id: 'msg-assistant-structured-1',
        role: 'assistant',
        content: [
          'Respiratory attenuation remains the strongest conflicting thread after adjudication [1].',
          '',
          'Sources:',
          '[1] PubMed PMID 12345678 retrospective cohort',
          '[2] FAERS adjudicated respiratory case cluster',
        ].join('\n'),
      },
    ]

    view.rerender(<SafetyWorkspace />)

    expect(await screen.findByText(/2 analysis blocks/i)).toBeTruthy()
    expect(screen.getAllByText(/structured provenance/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/parsed provenance/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/pubmed pmid 12345678 retrospective cohort/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/faers adjudicated respiratory case cluster/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/visible safety agent chat transcript/i)).toBeNull()
  })

  it('threads assistant replies back to the seeded case when parentMessageId points to the initial prompt', async () => {
    const view = render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()

    mockVisibleMessages = [
      {
        id: 'msg-user-seeded-1',
        role: 'user',
        content: 'Compare Dupixent for emerging signals',
      },
      {
        id: 'msg-assistant-seeded-1',
        role: 'assistant',
        parentMessageId: 'msg-user-seeded-1',
        content: 'The strongest comparator thread remains respiratory attenuation after adjudication [1].',
      },
    ]

    view.rerender(<SafetyWorkspace />)

    expect(await screen.findByText(/1 analysis block · 1 reply/i)).toBeTruthy()
    expect(screen.queryByText(/reviewer prompt/i)).toBeNull()
    expect(screen.getAllByText(/reply to analysis 1/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/the strongest comparator thread remains respiratory attenuation after adjudication/i).length).toBeGreaterThan(0)
  })

  it('threads tool outputs under the latest assistant reply when chat lineage exists', async () => {
    const view = render(<SafetyWorkspace />)

    const composer = await screen.findByLabelText(/research query/i)
    fireEvent.change(composer, { target: { value: 'Compare Dupixent for emerging signals' } })
    expect(await screen.findByText(/ready to run comparative review for dupixent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))
    expect(await screen.findByRole('heading', { name: /research is now running inside the case workspace\./i })).toBeTruthy()

    mockVisibleMessages = [
      {
        id: 'msg-user-tool-thread-1',
        role: 'user',
        content: 'Focus only on conflicting respiratory evidence.',
      },
      {
        id: 'msg-assistant-tool-thread-1',
        role: 'assistant',
        parentMessageId: 'msg-user-tool-thread-1',
        content: 'Conflicting respiratory evidence centers on post-adjudication attenuation in the current cohort [1].',
      },
    ]

    view.rerender(<SafetyWorkspace />)

    await act(async () => {
      render(
        <>{frontendToolConfig?.render({
          args: {
            content: 'Final assessment from the real push_assessment tool [1].',
            isFinal: true,
          },
          status: 'complete',
        })}</>,
        { container: document.createElement('div') },
      )
    })

    expect(await screen.findByText(/2 analysis blocks/i)).toBeTruthy()
    expect(screen.getByText(/2 replies/i)).toBeTruthy()
    expect(screen.getAllByText(/reply to analysis 2/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/assessment ready/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/final assessment from the real push_assessment tool/i)).toBeTruthy()
  })
})