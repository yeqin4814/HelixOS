import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const { getSessionMock } = vi.hoisted(() => {
  vi.stubEnv('NODE_ENV', 'production')
  return {
    getSessionMock: vi.fn(),
  }
})

vi.mock('../../../../packages/core/api/src/auth-service', () => ({
  authService: {
    getSession: getSessionMock,
  },
}))

import { requireAuthenticated, requireRole, validateJson } from '../../../../packages/core/auth/src/route-security'

describe('route-security', () => {
  beforeEach(() => {
    getSessionMock.mockReset()
  })

  it('returns structured unauthorized envelope', async () => {
    getSessionMock.mockResolvedValueOnce(null)
    const req = new NextRequest('http://localhost/api/test')
    const result = await requireAuthenticated(req)

    expect('response' in result).toBe(true)
    if ('response' in result) {
      expect(result.response.status).toBe(401)
      expect(await result.response.json()).toEqual(
        expect.objectContaining({
          success: false,
          error: 'Authentication required',
          code: 'UNAUTHORIZED',
          retryable: false,
        })
      )
    }
  })

  it('returns structured forbidden envelope', async () => {
    getSessionMock.mockResolvedValueOnce({ id: 'u-1', email: 'pv@example.com', role: 'pv_read_only' })
    const req = new NextRequest('http://localhost/api/test')
    const result = await requireRole(req, ['pv_admin'])

    expect('response' in result).toBe(true)
    if ('response' in result) {
      expect(result.response.status).toBe(403)
      expect(await result.response.json()).toEqual(
        expect.objectContaining({
          success: false,
          error: 'Forbidden',
          code: 'FORBIDDEN',
          retryable: false,
        })
      )
    }
  })

  it('returns structured bad request envelope for invalid json', async () => {
    const result = validateJson(
      {
        safeParse: () => ({
          success: false,
          error: {
            flatten: () => ({ issues: ['bad'] }),
          },
        }),
      } as any,
      { foo: 'bar' }
    )

    expect('response' in result).toBe(true)
    if ('response' in result) {
      expect(result.response.status).toBe(400)
      await expect(result.response.json()).resolves.toEqual(
        expect.objectContaining({
          success: false,
          error: 'Invalid request payload',
          code: 'INVALID_REQUEST_PAYLOAD',
          retryable: false,
        })
      )
    }
  })
})
