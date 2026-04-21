import * as fs from 'node:fs'
import { describe, it, expect } from 'vitest'

const FILES = [
  'components/domain/agentic-dqm/alignment-tab.tsx',
  'components/domain/collaboration/research-canvas.tsx',
  'components/domain/insights/insights-agent-panel.tsx',
  'components/domain/insights/page-components.tsx',
  'components/domain/insights/panel-components.tsx',
  'components/domain/semantic/discovery-gap-list.tsx',
]

describe('Toast-to-inline-feedback migration', () => {
  FILES.forEach((file) => {
    describe(file, () => {
      const src = fs.readFileSync(file, 'utf-8')

      it('does NOT import useToast', () => {
        expect(src).not.toMatch(/useToast/)
      })

      it('does NOT import from sonner', () => {
        expect(src).not.toMatch(/from\s+['"]sonner['"]/)
      })

      it('imports useFeedback from @/lib/hooks/use-feedback', () => {
        expect(src).toMatch(/import\s*\{[^}]*useFeedback[^}]*\}\s*from\s*['"]@\/lib\/hooks\/use-feedback['"]/)
      })

      it('imports InlineStatus from @/components/ui/inline-status', () => {
        expect(src).toMatch(/import\s*\{[^}]*InlineStatus[^}]*\}\s*from\s*['"]@\/components\/ui\/inline-status['"]/)
      })

      it('does NOT call showToast or toast()', () => {
        expect(src).not.toMatch(/showToast\s*\(/)
        expect(src).not.toMatch(/\btoast\s*\(/)
      })

      it('uses feedback.setSuccess, setError, or setLoading', () => {
        expect(src).toMatch(/feedback\.(setSuccess|setError|setLoading)\s*\(/)
      })

      it('renders <InlineStatus', () => {
        expect(src).toMatch(/<InlineStatus/)
      })
    })
  })
})
