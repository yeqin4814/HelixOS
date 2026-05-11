// @vitest-environment jsdom

import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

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
})