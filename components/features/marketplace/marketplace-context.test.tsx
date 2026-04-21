/**
 * Marketplace Context — Unit Tests
 * 
 * Tests the core business logic: asset approval, request lifecycle,
 * issue ticket creation, and state queries.
 * 
 * Note: These tests exercise the MarketplaceProvider's state management
 * logic through the useMarketplace hook via renderHook.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import React from 'react'

// Mock auth-context before import
vi.mock("@/components/auth-context", () => ({
    useAuth: vi.fn(() => ({ isAdmin: false }))
}))

vi.mock("@/lib/hooks/use-local-storage-sync", () => ({
    useLocalStorageSync: vi.fn()
}))

// Mock Server Actions
vi.mock("@/lib/actions/access-actions", () => ({
    getRequestsAction: vi.fn().mockResolvedValue([]),
    updateRequestStatusAction: vi.fn().mockResolvedValue({ success: true })
}))

// Mock UI components that might cause issues in JSDOM
vi.mock("@/components/atomic/toast", () => ({
    useToast: () => ({ toast: vi.fn() })
}))

import { MarketplaceProvider, useMarketplace } from './marketplace-context'
import { AccessRequest, Issue, RequestStatus } from "@/lib/types/marketplace"
import { updateRequestStatusAction } from '@/lib/actions/access-actions'

// Mock localStorage
const localStorageMock = (() => {
    let store: Record<string, string> = {}
    return {
        getItem: vi.fn((key: string) => store[key] || null),
        setItem: vi.fn((key: string, value: string) => { store[key] = value }),
        removeItem: vi.fn((key: string) => { delete store[key] }),
        clear: vi.fn(() => { store = {} }),
    }
})()

Object.defineProperty(global, 'localStorage', { value: localStorageMock })

function makeWrapper() {
    return ({ children }: { children: React.ReactNode }) =>
        React.createElement(MarketplaceProvider, null, children)
}

function createTestRequest(overrides: Partial<AccessRequest> = {}): AccessRequest {
    return {
        id: `REQ-${Math.random().toString(36).slice(2, 6)}`,
        assetId: 'asset-1',
        assetName: 'Test Dataset',
        requester: 'user@test.com',
        status: 'PENDING',
        reasoning: ['Needed for analysis'],
        timestamp: new Date().toISOString(),
        ...overrides,
    }
}

describe('MarketplaceContext', () => {
    beforeEach(() => {
        localStorageMock.clear()
        vi.clearAllMocks()
    })

    // =========================================================================
    // Asset Approval
    // =========================================================================

    describe('approveAsset', () => {
        it('adds asset to approved list', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })

            // SEED: Create a request first because approval logic depends on existing requests
            act(() => {
                result.current.addRequest(createTestRequest({ assetId: 'asset-1', status: 'PENDING' }))
            })

            act(() => {
                result.current.approveAsset('asset-1')
            })

            expect(result.current.isAssetApproved('asset-1')).toBe(true)
            expect(result.current.approvedAssets).toContain('asset-1')
        })

        it('does not duplicate approvals', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })

            // SEED: Create a request first
            act(() => {
                result.current.addRequest(createTestRequest({ assetId: 'asset-1', status: 'PENDING' }))
            })

            act(() => {
                result.current.approveAsset('asset-1')
                result.current.approveAsset('asset-1')
            })

            expect(result.current.approvedAssets.filter(a => a === 'asset-1')).toHaveLength(1)
        })

        it('also marks pending requests for that asset as APPROVED', async () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            // Wait for mount useEffect to finish
            await act(async () => { await new Promise(r => setTimeout(r, 50)) })
            const request = createTestRequest({ assetId: 'asset-2', status: 'PENDING' })

            act(() => {
                result.current.addRequest(request)
            })

            await act(async () => {
                await result.current.approveAsset('asset-2')
            })

            const updated = result.current.requests.find(r => r.id === request.id)
            expect(updated?.status).toBe('APPROVED')
        })

        it('persists approval for each pending request of the same asset', async () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            await act(async () => { await new Promise(r => setTimeout(r, 50)) })

            act(() => {
                result.current.addRequest(createTestRequest({ id: 'REQ-A', assetId: 'asset-bulk', status: 'PENDING' }))
                result.current.addRequest(createTestRequest({ id: 'REQ-B', assetId: 'asset-bulk', status: 'ESCALATED' }))
            })

            await act(async () => {
                await result.current.approveAsset('asset-bulk')
            })

            expect(updateRequestStatusAction).toHaveBeenCalledWith('REQ-A', 'APPROVED')
            expect(updateRequestStatusAction).toHaveBeenCalledWith('REQ-B', 'APPROVED')
        })
    })

    // =========================================================================
    // Request Lifecycle
    // =========================================================================

    describe('addRequest', () => {
        it('adds request to the list', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            const request = createTestRequest()

            act(() => {
                result.current.addRequest(request)
            })

            expect(result.current.requests).toHaveLength(1)
            expect(result.current.requests[0]).toEqual(request)
        })

        it('prepends new requests (most recent first)', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            const first = createTestRequest({ id: 'REQ-first' })
            const second = createTestRequest({ id: 'REQ-second' })

            act(() => {
                result.current.addRequest(first)
            })
            act(() => {
                result.current.addRequest(second)
            })

            expect(result.current.requests[0].id).toBe('REQ-second')
        })
    })

    describe('rejectRequest', () => {
        it('changes request status to REJECTED', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            const request = createTestRequest({ id: 'REQ-rej' })

            act(() => {
                result.current.addRequest(request)
            })
            act(() => {
                result.current.rejectRequest('REQ-rej')
            })

            const updated = result.current.requests.find(r => r.id === 'REQ-rej')
            expect(updated?.status).toBe('REJECTED')
        })

        it('creates an issue ticket on rejection', async () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            // Wait for mount useEffect to finish
            await act(async () => { await new Promise(r => setTimeout(r, 50)) })

            // Baseline issues (DEFAULT_ISSUES is 3)
            const baselineCount = result.current.issues.length

            const request = createTestRequest({ id: 'REQ-rej2', assetName: 'Sensitive Data' })

            await act(async () => {
                await result.current.addRequest(request)
            })
            await act(async () => {
                await result.current.rejectRequest('REQ-rej2')
            })

            // Should be baseline + 1
            expect(result.current.issues).toHaveLength(baselineCount + 1)
            const newIssue = result.current.issues[0]
            expect(newIssue.title).toContain('Rejected Access')
            expect(newIssue.title).toContain('Sensitive Data')
            expect(newIssue.sev).toBe('Sev3')
            expect(newIssue.sourceRequestId).toBe('REQ-rej2')
        })

        it('is a no-op for unknown request IDs', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            const before = result.current.requests.length

            act(() => {
                result.current.rejectRequest('NONEXISTENT')
            })

            expect(result.current.requests.length).toBe(before)
        })
    })

    describe('escalateRequest', () => {
        it('changes request status to ESCALATED', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            const request = createTestRequest({ id: 'REQ-esc' })

            act(() => {
                result.current.addRequest(request)
            })
            act(() => {
                result.current.escalateRequest('REQ-esc', 'Needs manager review')
            })

            const updated = result.current.requests.find(r => r.id === 'REQ-esc')
            expect(updated?.status).toBe('ESCALATED')
        })

        it('creates a Sev2 issue ticket on escalation', async () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            // Wait for mount useEffect to finish
            await act(async () => { await new Promise(r => setTimeout(r, 50)) })

            // Baseline issues (DEFAULT_ISSUES is 3)
            const baselineCount = result.current.issues.length

            const request = createTestRequest({ id: 'REQ-esc2', assetName: 'PII Dataset' })

            await act(async () => {
                await result.current.addRequest(request)
            })
            await act(async () => {
                await result.current.escalateRequest('REQ-esc2', 'PII concern')
            })

            // Should be baseline + 1
            expect(result.current.issues).toHaveLength(baselineCount + 1)
            const newIssue = result.current.issues[0]
            expect(newIssue.title).toContain('Escalated Access')
            expect(newIssue.sev).toBe('Sev2')
            expect(newIssue.impact).toBe('Medium')
        })
    })

    // =========================================================================
    // State Queries
    // =========================================================================

    describe('isRequestPending', () => {
        it('returns true for PENDING requests', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })

            act(() => {
                result.current.addRequest(createTestRequest({ assetId: 'a1', status: 'PENDING' }))
            })

            expect(result.current.isRequestPending('a1')).toBe(true)
        })

        it('returns true for ESCALATED requests (still pending human decision)', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })

            act(() => {
                result.current.addRequest(createTestRequest({ assetId: 'a2', status: 'ESCALATED' }))
            })

            expect(result.current.isRequestPending('a2')).toBe(true)
        })

        it('returns false for APPROVED requests', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })

            act(() => {
                result.current.addRequest(createTestRequest({ assetId: 'a3', status: 'APPROVED' }))
            })

            expect(result.current.isRequestPending('a3')).toBe(false)
        })

        it('returns false for assets with no requests', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            expect(result.current.isRequestPending('nonexistent')).toBe(false)
        })
    })

    describe('isAssetApproved', () => {
        it('returns false for unapproved assets', () => {
            const { result } = renderHook(() => useMarketplace(), { wrapper: makeWrapper() })
            expect(result.current.isAssetApproved('unknown')).toBe(false)
        })
    })
})
