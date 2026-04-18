import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import fs from 'fs'
import path from 'path'

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => children,
}))

// Mock lucide-react icons
vi.mock('lucide-react', () => {
  const icon = ({ children, ...props }: any) => <svg {...props}>{children}</svg>
  return new Proxy({}, { get: () => icon })
})

// Mock useFeedback
const mockSetSuccess = vi.fn()
const mockSetError = vi.fn()
const mockSetLoading = vi.fn()
const mockReset = vi.fn()
vi.mock('@/lib/hooks/use-feedback', () => ({
  useFeedback: () => ({
    feedback: { status: 'idle' as const },
    setSuccess: mockSetSuccess,
    setError: mockSetError,
    setLoading: mockSetLoading,
    reset: mockReset,
  }),
}))

// Mock InlineStatus
vi.mock('@/components/ui/inline-status', () => ({
  InlineStatus: ({ feedback }: any) => (
    feedback.status !== 'idle' ? <span data-testid="inline-status">{feedback.message}</span> : null
  ),
}))

// Mock other UI components
vi.mock('@/components/ui/badge', () => ({
  Badge: ({ children, ...props }: any) => <span {...props}>{children}</span>,
}))
vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, ...props }: any) => <button onClick={onClick} {...props}>{children}</button>,
}))
vi.mock('@/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}))

const SOURCE_PATH = path.resolve(__dirname, '../../../components/domain/operations/ai-observatory/agent-fleet-map.tsx')
const source = fs.readFileSync(SOURCE_PATH, 'utf-8')

describe('AgentFleetMap UX fixes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // T2: No useToast import
  it('should not import useToast', () => {
    expect(source).not.toContain('useToast')
    expect(source).not.toContain("from \"@/components/ui/toast\"")
  })

  // T2: Uses useFeedback
  it('should import useFeedback', () => {
    expect(source).toContain('useFeedback')
    expect(source).toContain('@/lib/hooks/use-feedback')
  })

  // T2: Uses InlineStatus
  it('should import and render InlineStatus', () => {
    expect(source).toContain('InlineStatus')
    expect(source).toContain('@/components/ui/inline-status')
  })

  it('should render InlineStatus in JSX', () => {
    expect(source).toContain('<InlineStatus')
  })

  // Y4: No `any` types
  it('should not contain any `any` type annotations', () => {
    const lines = source.split('\n').filter(l => !l.trim().startsWith('//') && !l.trim().startsWith('*'))
    const anyUsages = lines.filter(l => /:\s*any\b|<any>|as\s+any/.test(l))
    expect(anyUsages).toEqual([])
  })

  // A8: Agent cards keyboard accessible
  describe('accessibility - agent cards', () => {
    it('source should have interactive agent cards with buttons', () => {
      expect(source).toContain('onClick')
      expect(source).toContain('Button')
    })
  })

  // A9: Status indicators have text alternatives
  describe('accessibility - status indicators', () => {
    it('should have aria-labels on status indicators', () => {
      expect(source).toMatch(/aria-label.*status/i)
    })

    it('should have aria-hidden on decorative status dots', () => {
      expect(source).toContain('aria-hidden="true"')
    })
  })
})
