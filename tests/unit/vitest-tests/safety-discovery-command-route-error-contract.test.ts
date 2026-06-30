import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const {
  requireRoleMock,
  getConfigOverviewMock,
  classifyDiscoveryCommandMock,
  buildWorkflowPlanResultMock,
} = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  getConfigOverviewMock: vi.fn(),
  classifyDiscoveryCommandMock: vi.fn(),
  buildWorkflowPlanResultMock: vi.fn(),
}))

vi.mock('@/lib/api/route-security', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api/route-security')>('@/lib/api/route-security')
  return {
    ...actual,
    requireRole: requireRoleMock,
  }
})

vi.mock('@/lib/services/safety/config-service', async () => {
  const actual = await vi.importActual<typeof import('@/lib/services/safety/config-service')>(
    '@/lib/services/safety/config-service'
  )
  return {
    ...actual,
    safetyConfigService: {
      ...actual.safetyConfigService,
      getConfigOverview: getConfigOverviewMock,
    },
  }
})

vi.mock('@/lib/services/safety/discovery-command-service', async () => {
  const actual = await vi.importActual<typeof import('@/lib/services/safety/discovery-command-service')>(
    '@/lib/services/safety/discovery-command-service'
  )
  return {
    ...actual,
    classifyDiscoveryCommand: classifyDiscoveryCommandMock,
    buildWorkflowPlanResult: buildWorkflowPlanResultMock,
  }
})

import { POST } from '@/app/api/safety/discovery-command/route'

describe('POST /api/safety/discovery-command error contract', () => {
  beforeEach(() => {
    requireRoleMock.mockReset()
    getConfigOverviewMock.mockReset()
    classifyDiscoveryCommandMock.mockReset()
    buildWorkflowPlanResultMock.mockReset()
  })

  it('passes through unauthorized response and injects correlation header', async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: 'Authentication required' }, { status: 401 }),
    })

    const req = new NextRequest('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'safety-discovery-command-unauth-1',
      },
      body: JSON.stringify({ query: 'plan workflow for aspirin' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
    expect(res.headers.get('X-Request-ID')).toBe('safety-discovery-command-unauth-1')
  })

  it('returns 400 validation response with correlation header', async () => {
    requireRoleMock.mockResolvedValue({ user: { id: 'u-1', role: 'pv_reviewer' } })

    const req = new NextRequest('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'safety-discovery-command-validate-1',
      },
      body: JSON.stringify({ query: '' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    expect(res.headers.get('X-Request-ID')).toBe('safety-discovery-command-validate-1')
  })

  it('preserves 403 role mapping and injects correlation header', async () => {
    requireRoleMock.mockResolvedValue({ user: { id: 'u-1', role: 'pv_reviewer' } })
    getConfigOverviewMock.mockResolvedValue({ products: [] })
    classifyDiscoveryCommandMock.mockReturnValue({ kind: 'watchlist-add', drugQuery: 'aspirin' })

    const req = new NextRequest('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'safety-discovery-command-forbidden-1',
      },
      body: JSON.stringify({ query: 'add aspirin to watchlist' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(403)
    expect(res.headers.get('X-Request-ID')).toBe('safety-discovery-command-forbidden-1')
    await expect(res.json()).resolves.toEqual({ error: 'Watchlist updates require pv_admin access.' })
  })

  it('returns M11-2 envelope fields on unhandled failures', async () => {
    requireRoleMock.mockResolvedValue({ user: { id: 'u-1', role: 'pv_reviewer' } })
    getConfigOverviewMock.mockRejectedValueOnce(new Error('discovery command backend unavailable'))

    const req = new NextRequest('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'safety-discovery-command-fail-1',
        'X-Tenant-ID': 'tenant-a',
      },
      body: JSON.stringify({ query: 'plan workflow for aspirin' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(500)
    expect(res.headers.get('X-Request-ID')).toBe('safety-discovery-command-fail-1')

    const body = await res.json()
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: 'INTERNAL_SERVER_ERROR',
        retryable: false,
        correlationId: 'safety-discovery-command-fail-1',
        tenantId: 'tenant-a',
      })
    )
  })

  it('returns workflow plan payload on success', async () => {
    requireRoleMock.mockResolvedValue({ user: { id: 'u-1', role: 'pv_reviewer' } })
    getConfigOverviewMock.mockResolvedValue({ products: [{ id: 'p1', name: 'Aspirin', status: 'active' }] })
    classifyDiscoveryCommandMock.mockReturnValue({ kind: 'workflow-plan' })
    buildWorkflowPlanResultMock.mockReturnValue({ summary: 'Plan ready', tasks: [] })

    const req = new NextRequest('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'safety-discovery-command-ok-1',
      },
      body: JSON.stringify({ query: 'plan workflow for aspirin' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(res.headers.get('X-Request-ID')).toBe('safety-discovery-command-ok-1')
    await expect(res.json()).resolves.toEqual({ result: { summary: 'Plan ready', tasks: [] } })
    expect(buildWorkflowPlanResultMock).toHaveBeenCalledWith('plan workflow for aspirin', [
      { id: 'p1', name: 'Aspirin', status: 'active' },
    ])
  })
})
