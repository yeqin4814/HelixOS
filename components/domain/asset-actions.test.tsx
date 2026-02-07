
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { AssetActions } from './asset-actions'
import React from 'react'

// Mock the Auth Context
const mockUseAuth = vi.fn()
vi.mock('@/components/auth-context', () => ({
    useAuth: () => mockUseAuth()
}))

// Mock the Modal to avoid testing its internals
vi.mock('@/components/domain/access-request-modal', () => ({
    AccessRequestModal: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <div data-testid="mock-modal">Modal Open</div> : null
}))

describe('AssetActions Component', () => {
    afterEach(() => {
        cleanup()
    })

    const mockAssetTitle = "Test Asset"

    it('renders Request button for Business User', () => {
        mockUseAuth.mockReturnValue({ isBusinessUser: true })
        render(<AssetActions assetTitle={mockAssetTitle} />)

        expect(screen.getByRole('button', { name: /request/i })).toBeDefined()
    })

    it('does NOT render Request button for Admin (or non-business user)', () => {
        mockUseAuth.mockReturnValue({ isBusinessUser: false })
        render(<AssetActions assetTitle={mockAssetTitle} />)

        expect(screen.queryByRole('button', { name: /request/i })).toBeNull()
    })

    it('opens modal when Request button is clicked', () => {
        mockUseAuth.mockReturnValue({ isBusinessUser: true })
        render(<AssetActions assetTitle={mockAssetTitle} />)

        const button = screen.getByRole('button', { name: /request/i })
        fireEvent.click(button)

        expect(screen.getByTestId('mock-modal')).toBeDefined()
    })
})
