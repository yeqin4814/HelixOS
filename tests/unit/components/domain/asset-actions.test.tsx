
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import React from 'react'

// Mock the Auth Context
const mockUseAuth = vi.fn()
vi.mock('@/components/auth-context', () => ({
    useAuth: () => mockUseAuth()
}))

// Mock next/dynamic to return the component directly
vi.mock('next/dynamic', () => ({
    default: () => {
        return function MockModal({ isOpen }: { isOpen: boolean }) {
            return isOpen ? <div data-testid="mock-modal">Modal Open</div> : null
        }
    }
}))

// Mock next/navigation
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        prefetch: vi.fn(),
    })
}))

// Mock the Marketplace Context
const mockUseMarketplace = vi.fn()
vi.mock('@/components/features/marketplace/marketplace-context', () => ({
    useMarketplace: () => mockUseMarketplace()
}))

import { AssetActions } from '@/components/features/asset-actions'

describe('AssetActions Component', () => {
    afterEach(() => {
        cleanup()
    })

    const mockAssetTitle = "Test Asset"
    const mockAssetId = "test-id"

    it('renders Request button for Business User', () => {
        mockUseAuth.mockReturnValue({ isBusinessUser: true })
        mockUseMarketplace.mockReturnValue({
            isAssetApproved: vi.fn().mockReturnValue(false),
            approveAsset: vi.fn()
        })
        render(<AssetActions assetTitle={mockAssetTitle} assetId={mockAssetId} />)

        expect(screen.getByRole('button', { name: /request/i })).toBeDefined()
    })

    it('does NOT render Request button for Admin (or non-business user)', () => {
        mockUseAuth.mockReturnValue({ isBusinessUser: false })
        mockUseMarketplace.mockReturnValue({
            isAssetApproved: vi.fn().mockReturnValue(false),
            approveAsset: vi.fn()
        })
        render(<AssetActions assetTitle={mockAssetTitle} assetId={mockAssetId} />)

        expect(screen.queryByRole('button', { name: /request/i })).toBeNull()
    })

    it('opens modal when Request button is clicked', () => {
        mockUseAuth.mockReturnValue({ isBusinessUser: true })
        mockUseMarketplace.mockReturnValue({
            isAssetApproved: vi.fn().mockReturnValue(false),
            approveAsset: vi.fn()
        })
        render(<AssetActions assetTitle={mockAssetTitle} assetId={mockAssetId} />)

        const button = screen.getByRole('button', { name: /request/i })
        fireEvent.click(button)

        expect(screen.getByTestId('mock-modal')).toBeDefined()
    })
})
