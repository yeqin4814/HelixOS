import { describe, it, expect } from 'vitest'
import * as fs from 'node:fs'
import * as path from 'node:path'

const FILES = [
  'app/policies/page.tsx',
  'app/policies/codified/page.tsx',
  'app/quality/fit-assessment/page.tsx',
  'components/domain/policy-list.tsx',
  'components/domain/quality-rule-list.tsx',
  'components/domain/quality/critical-issues-modal.tsx',
  'components/domain/governance/safety-dashboard.tsx',
  'components/domain/trusted-ai-dashboard.tsx',
]

const root = path.resolve(__dirname, '../..')

describe('toast → inline feedback migration', () => {
  FILES.forEach((file) => {
    const abs = path.join(root, file)
    const src = fs.readFileSync(abs, 'utf-8')

    describe(file, () => {
      it('does NOT import useToast', () => {
        expect(src).not.toMatch(/useToast/)
      })

      it('does NOT import from sonner', () => {
        expect(src).not.toMatch(/from\s+['"]sonner['"]/)
      })

      it('imports useFeedback', () => {
        expect(src).toMatch(/useFeedback/)
      })

      it('does NOT call showToast or toast(', () => {
        expect(src).not.toMatch(/showToast\s*\(/)
        expect(src).not.toMatch(/\btoast\s*\(/)
      })
    })
  })
})
