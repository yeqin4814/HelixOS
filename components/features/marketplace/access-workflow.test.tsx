
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { MarketplaceProvider, useMarketplace } from '@/components/features/marketplace/marketplace-context'
import { ProductCard } from '@/components/features/product-card'
import { AuthProvider } from '@/components/auth-context'

// --- MOCKS ---

// Mock Auth
vi.mock('@/lib/auth-client', () => ({
    authClient: {
        useSession: vi.fn().mockReturnValue({
            data: {
                user: { email: 'admin@helix.os', name: 'Admin User', role: 'admin' }
            },
            isPending: false,
            error: null
        }),
        signIn: { email: vi.fn() },
        signOut: vi.fn()
    }
}))

// Mock Server Actions
const mockUpdateStatus = vi.fn().mockResolvedValue({ success: true })
vi.mock('@/lib/actions/access-actions', () => ({
    getRequestsAction: vi.fn().mockResolvedValue([]),
    evaluateAccessRequestAction: vi.fn(),
    updateRequestStatusAction: (id: string, status: string) => mockUpdateStatus(id, status)
}))

// Mock Utils
vi.mock('@/lib/utils', () => ({
    cn: (...inputs: any[]) => inputs.join(' ')
}))

// Mock ScrollIntoView
window.HTMLElement.prototype.scrollIntoView = vi.fn()

// Test Component to consume Context
const TestMarketplaceAdmin = () => {
    const { requests, approveAsset, rejectRequest, addRequest } = useMarketplace()
    return (
        <div>
            <div data-testid="request-status-req-1">
                {requests.find(r => r.id === 'req-1')?.status || 'NotFound'}
            </div>

            <button onClick={() => addRequest({
                id: 'req-1',
                assetId: 'asset-1',
                assetName: 'Test Asset',
                requester: 'Test User',
                status: 'PENDING',
                reasoning: [],
                timestamp: new Date().toISOString()
            })}>Add Requests</button>

            <button onClick={() => approveAsset('asset-1')}>Approve Asset 1</button>
            <button onClick={() => rejectRequest('req-1')}>Reject Req 1</button>
        </div>
    )
}

describe('Access Workflow & Ticket Creation', () => {

    afterEach(() => {
        cleanup()
        vi.clearAllMocks()
        localStorage.clear()
    })

    beforeEach(() => {
        localStorage.setItem('helix_session_unlocked', 'true')
    })

    it('Admin can APPROVE a request', async () => {
        render(
            <AuthProvider>
                <MarketplaceProvider>
                    <TestMarketplaceAdmin />
                </MarketplaceProvider>
            </AuthProvider>
        )

        await waitFor(() => expect(screen.getByText('Add Requests')).toBeDefined())

        // 1. Add Request
        fireEvent.click(screen.getByText('Add Requests'))
        expect(screen.getByTestId('request-status-req-1').textContent).toBe('PENDING')

        // 2. Approve
        fireEvent.click(screen.getByText('Approve Asset 1'))

        // 3. Verify Local State Update
        expect(screen.getByTestId('request-status-req-1').textContent).toBe('APPROVED')

        // 4. Verify Server Action Call
        expect(mockUpdateStatus).toHaveBeenCalledWith(expect.any(String), 'APPROVED')
    })

    it('Admin can REJECT a request', async () => {
        render(
            <AuthProvider>
                <MarketplaceProvider>
                    <TestMarketplaceAdmin />
                </MarketplaceProvider>
            </AuthProvider>
        )

        await waitFor(() => expect(screen.getByText('Add Requests')).toBeDefined())

        // 1. Add Request
        fireEvent.click(screen.getByText('Add Requests'))
        expect(screen.getByTestId('request-status-req-1').textContent).toBe('PENDING')

        // 2. Reject
        fireEvent.click(screen.getByText('Reject Req 1'))

        // 3. Verify Local State Update
        expect(screen.getByTestId('request-status-req-1').textContent).toBe('REJECTED')

        // 4. Verify Server Action Call
        expect(mockUpdateStatus).toHaveBeenCalledWith('req-1', 'REJECTED')
    })
})
