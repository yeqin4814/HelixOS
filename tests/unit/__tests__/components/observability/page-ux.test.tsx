import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import fs from 'fs'

const mockSearchParams = new URLSearchParams()
const mockReplace = vi.fn()
vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/observability',
}))

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}))

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => children,
}))

vi.mock('lucide-react', () => {
  const mk = (name: string) => (props: any) => <svg data-testid={`icon-${name}`} {...props} />
  return {
    ActivitySquare: mk('ActivitySquare'),
    BrainCircuit: mk('BrainCircuit'),
    Terminal: mk('Terminal'),
    Network: mk('Network'),
    Shield: mk('Shield'),
    Gauge: mk('Gauge'),
    FlaskConical: mk('FlaskConical'),
    Coins: mk('Coins'),
    CheckCircle2: mk('CheckCircle2'),
    ShieldAlert: mk('ShieldAlert'),
    RefreshCcw: mk('RefreshCcw'),
    LayoutDashboard: mk('LayoutDashboard'),
    Database: mk('Database'),
    Zap: mk('Zap'),
    Activity: mk('Activity'),
  }
})

vi.mock('@/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}))

vi.mock('@/components/ui/page-header', () => ({
  PageHeader: ({ children, ...props }: any) => (
    <div data-testid="page-header">
      <h1>{props.title}</h1>
      {children}
    </div>
  ),
}))

vi.mock('@/components/domain/kpi-card', () => ({
  KPICard: ({ title }: any) => <div data-testid={`kpi-${title}`}>{title}</div>,
}))

vi.mock('@/components/domain/operations/observability/metric-stream', () => ({
  MetricStream: () => <div data-testid="metric-stream" />,
}))
vi.mock('@/components/domain/operations/observability/cleansing-queue', () => ({
  CleansingQueue: () => <div data-testid="cleansing-queue" />,
}))
vi.mock('@/components/domain/operations/observability/health-scorecard', () => ({
  HealthScorecard: () => <div data-testid="health-scorecard" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/trace-list', () => ({
  TraceList: () => <div data-testid="trace-list" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/evaluation-engine', () => ({
  EvaluationEngine: () => <div data-testid="eval-engine" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/prompt-optimizer', () => ({
  PromptOptimizer: () => <div data-testid="prompt-optimizer" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/system-guardrails', () => ({
  SystemGuardrails: () => <div data-testid="system-guardrails" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/cost-accounting', () => ({
  CostAccounting: () => <div data-testid="cost-accounting" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/agent-fleet-map', () => ({
  AgentFleetMap: () => <div data-testid="agent-fleet-map" />,
}))
vi.mock('@/components/domain/operations/ai-observatory/connector-monitoring', () => ({
  ConnectorMonitoring: () => <div data-testid="connector-monitoring" />,
}))

vi.mock('@/components/ui/inline-status', () => ({
  InlineStatus: ({ feedback }: any) =>
    feedback?.status !== 'idle' ? <span data-testid="inline-status">{feedback?.message}</span> : null,
}))

vi.mock('@/lib/hooks/use-feedback', () => ({
  useFeedback: () => ({
    feedback: { status: 'idle', message: null },
    setLoading: vi.fn(),
    setSuccess: vi.fn(),
    setError: vi.fn(),
    reset: vi.fn(),
  }),
}))

vi.mock('@/lib/feedback/inline-feedback', () => ({
  createFeedbackState: () => ({ status: 'idle', message: null }),
  feedbackLoading: (msg: string) => ({ status: 'loading', message: msg }),
  feedbackSuccess: (msg: string) => ({ status: 'success', message: msg }),
  feedbackError: (msg: string) => ({ status: 'error', message: msg }),
  AUTO_DISMISS_MS: 3000,
}))

import ObservabilityPage from '@/app/observability/page'

beforeEach(() => {
  mockReplace.mockClear()
})

describe('Observability Page UX', () => {
  // L2: overflow-hidden → overflow-auto/overflow-y-auto
  test('main container uses overflow-y-auto not overflow-hidden', () => {
    const { container } = render(<ObservabilityPage />)
    const mainDiv = container.firstElementChild as HTMLElement
    expect(mainDiv.className).not.toContain('overflow-hidden')
    expect(mainDiv.className).toMatch(/overflow-(auto|y-auto)/)
  })

  // L5: mb-8 → mb-4
  test('KPI grid uses mb-4 not mb-8', () => {
    const { container } = render(<ObservabilityPage />)
    const kpiGrid = container.querySelector('.grid.grid-cols-1')
    expect(kpiGrid?.className).toContain('mb-4')
    expect(kpiGrid?.className).not.toContain('mb-8')
  })

  // L5: perspective switcher mb-8 → mb-4
  test('perspective switcher uses mb-4 not mb-8', () => {
    const { container } = render(<ObservabilityPage />)
    const nav = container.querySelector('nav')
    const wrapper = nav?.parentElement
    expect(wrapper?.className).toContain('mb-4')
    expect(wrapper?.className).not.toContain('mb-8')
  })

  // T3: no useToast
  test('does not import or use useToast', () => {
    const source = fs.readFileSync('app/observability/page.tsx', 'utf-8')
    expect(source).not.toContain('useToast')
    expect(source).toContain('useFeedback')
  })

  // U1: tab in URL
  test('reads active tab from URL searchParams', () => {
    render(<ObservabilityPage />)
    // Default should be 'data' (from URL param or fallback)
    expect(screen.getByTestId('metric-stream')).toBeTruthy()
  })

  test('clicking AI tab calls router.replace with ?tab=ai', () => {
    render(<ObservabilityPage />)
    const aiButton = screen.getByText('AI Reasoning')
    fireEvent.click(aiButton)
    expect(mockReplace).toHaveBeenCalledWith(
      expect.stringContaining('tab=ai'),
      expect.objectContaining({ scroll: false })
    )
  })

  test('clicking Data Health tab calls router.replace with ?tab=data', () => {
    render(<ObservabilityPage />)
    // First switch to AI
    fireEvent.click(screen.getByText('AI Reasoning'))
    mockReplace.mockClear()
    fireEvent.click(screen.getByText('Data Health'))
    expect(mockReplace).toHaveBeenCalledWith(
      expect.stringContaining('tab=data'),
      expect.objectContaining({ scroll: false })
    )
  })

  // Type safety: no `any` types
  test('page.tsx has no any types', () => {
    const source = fs.readFileSync('app/observability/page.tsx', 'utf-8')
    expect(source).not.toMatch(/icon:\s*any/)
    expect(source).not.toMatch(/props:\s*any/)
  })
})
