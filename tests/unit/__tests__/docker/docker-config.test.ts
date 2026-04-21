import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

const ROOT = path.resolve(__dirname, '../..')

function readFile(name: string): string {
  return fs.readFileSync(path.join(ROOT, name), 'utf-8')
}

describe('Docker Configuration', () => {
  describe('Dockerfile', () => {
    it('exists', () => {
      expect(fs.existsSync(path.join(ROOT, 'Dockerfile'))).toBe(true)
    })

    it('uses multi-stage build with deps, builder, and runner stages', () => {
      const content = readFile('Dockerfile')
      expect(content).toMatch(/FROM\s+.*\s+AS\s+deps/i)
      expect(content).toMatch(/FROM\s+.*\s+AS\s+builder/i)
      expect(content).toMatch(/FROM\s+.*\s+AS\s+runner/i)
    })

    it('uses non-root user in runner stage', () => {
      const content = readFile('Dockerfile')
      // After the runner stage, should create/use a non-root user
      const runnerSection = content.split(/AS\s+runner/i)[1]
      expect(runnerSection).toBeDefined()
      expect(runnerSection).toMatch(/USER\s+(?!root)\w+/i)
    })

    it('configures health check', () => {
      const content = readFile('Dockerfile')
      expect(content).toMatch(/HEALTHCHECK/i)
      expect(content).toMatch(/\/api\/health/)
    })

    it('exposes port 3000', () => {
      const content = readFile('Dockerfile')
      expect(content).toMatch(/EXPOSE\s+3000/)
    })

    it('uses node alpine base image', () => {
      const content = readFile('Dockerfile')
      expect(content).toMatch(/FROM\s+node:\d+.*alpine/i)
    })
  })

  describe('docker-compose.yml', () => {
    it('exists', () => {
      expect(fs.existsSync(path.join(ROOT, 'docker-compose.yml'))).toBe(true)
    })

    it('defines dev and prod services', () => {
      const content = readFile('docker-compose.yml')
      expect(content).toMatch(/\bdev\b/)
      expect(content).toMatch(/\bprod\b/)
    })

    it('mounts source volume for dev service', () => {
      const content = readFile('docker-compose.yml')
      // Dev service should have volume mount for source code
      expect(content).toMatch(/\.\/:/m)
    })

    it('persists SQLite data via volume', () => {
      const content = readFile('docker-compose.yml')
      expect(content).toMatch(/sqlite|data/i)
    })
  })

  describe('docker-compose.prod.yml', () => {
    it('exists', () => {
      expect(fs.existsSync(path.join(ROOT, 'docker-compose.prod.yml'))).toBe(true)
    })

    it('contains production overrides', () => {
      const content = readFile('docker-compose.prod.yml')
      expect(content).toMatch(/prod/)
    })
  })

  describe('.dockerignore', () => {
    it('exists', () => {
      expect(fs.existsSync(path.join(ROOT, '.dockerignore'))).toBe(true)
    })

    it('excludes node_modules, .git, .next, and worktrees', () => {
      const content = readFile('.dockerignore')
      expect(content).toContain('node_modules')
      expect(content).toContain('.git')
      expect(content).toContain('.next')
      expect(content).toContain('worktrees')
    })

    it('excludes test files', () => {
      const content = readFile('.dockerignore')
      expect(content).toMatch(/__tests__|\.test\.|tests/)
    })
  })
})
