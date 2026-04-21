import { describe, test, expect } from 'vitest'
import * as fs from 'node:fs'
import * as path from 'node:path'

const SOURCE_PATH = path.join(process.cwd(), 'lib/notebook/git-notebook-repository.ts')
const source = fs.readFileSync(SOURCE_PATH, 'utf-8')

describe('GitNotebookRepository safe-exec migration', () => {
  test('does NOT import execSync from child_process', () => {
    expect(source).not.toContain("from 'child_process'")
    expect(source).not.toContain('from "child_process"')
    expect(source).not.toContain('execSync')
  })

  test('imports safeExec from lib/shell/safe-exec', () => {
    expect(source).toContain('safeExec')
    expect(source).toContain('@/lib/shell/safe-exec')
  })

  test('imports sanitizeShellArg from lib/shell/safe-exec', () => {
    expect(source).toContain('sanitizeShellArg')
  })

  test('sanitizes note id before passing to git commands', () => {
    expect(source).toContain('sanitizeShellArg(id)')
  })

  test('uses safeExec for git rev-parse in ensureDir', () => {
    expect(source).toMatch(/safeExec\(\s*['"]git['"].*rev-parse/)
  })

  test('uses safeExec for git init in ensureDir', () => {
    expect(source).toMatch(/safeExec\(\s*['"]git['"].*init/)
  })

  test('ensureDir is async', () => {
    expect(source).toMatch(/private\s+async\s+ensureDir/)
  })
})
