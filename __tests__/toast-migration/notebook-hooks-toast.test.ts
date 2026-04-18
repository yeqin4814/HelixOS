import { describe, it, expect } from 'vitest'
import * as fs from 'node:fs'
import * as path from 'node:path'

const ROOT = path.resolve(__dirname, '../..')

const FILES = [
  'app/research-notebook/page.tsx',
  'components/research-notebook/AddToNotebookDropdown.tsx',
  'components/research-notebook/FileIngestionZone.tsx',
  'components/research-notebook/layout/ResearchSidebar.tsx',
  'components/research-notebook/tabs/DiscoverTab.tsx',
  'components/research-notebook/UnifiedIngestionHub.tsx',
  'lib/hooks/use-alignment-workspace.ts',
  'lib/hooks/use-codified-policy.ts',
  'lib/hooks/use-discovery-scout.ts',
  'lib/hooks/use-discovery.ts',
  'lib/hooks/use-internal-docs.ts',
  'lib/hooks/use-notebook-persistence.ts',
  'lib/hooks/use-notebook-view.ts',
  'lib/hooks/use-research-data.ts',
  'lib/hooks/use-research-graph-actions.ts',
  'lib/store/use-native-notebooks.ts',
]

describe('Toast → inline feedback migration', () => {
  for (const file of FILES) {
    describe(file, () => {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf-8')

      it('does not import useToast', () => {
        expect(src).not.toMatch(/import\s.*useToast/)
      })

      it('does not import from sonner', () => {
        expect(src).not.toMatch(/from\s+['"]sonner['"]/)
      })

      it('does not call toast.*() or showToast()', () => {
        // Exclude comment lines
        const codeLines = src.split('\n').filter(l => !l.trimStart().startsWith('//'))
        const code = codeLines.join('\n')
        expect(code).not.toMatch(/\btoast\s*\.\s*(success|error|info|warning|promise)\s*\(/)
        expect(code).not.toMatch(/\bsonnerToast\s*\.\s*(success|error|info|warning|promise)\s*\(/)
        expect(code).not.toMatch(/\bshowToast\s*\(/)
        expect(code).not.toMatch(/\btoast\s*\(\s*\{/)
      })

      it('imports useFeedback', () => {
        expect(src).toMatch(/import\s.*useFeedback.*from\s+['"]@\/lib\/hooks\/use-feedback['"]/)
      })

      if (file.endsWith('.tsx')) {
        it('imports InlineStatus', () => {
          expect(src).toMatch(/import\s.*InlineStatus.*from\s+['"]@\/components\/ui\/inline-status['"]/)
        })

        it('renders <InlineStatus', () => {
          expect(src).toMatch(/<InlineStatus\s/)
        })
      }
    })
  }
})
