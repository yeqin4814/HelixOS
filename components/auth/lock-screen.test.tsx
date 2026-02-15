
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { AuthProvider } from '@/components/auth-context'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock auth client
vi.mock('@/lib/auth-client', () => ({
    authClient: {
        useSession: vi.fn().mockReturnValue({
            data: { user: { email: 'test@helix.os' } },
            isPending: false,
            error: null
        }),
        signIn: { email: vi.fn() },
        signOut: vi.fn()
    }
}))

// Mock Utils
vi.mock('@/lib/utils', () => ({
    cn: (...inputs: any[]) => inputs.join(' ')
}))

describe('Global Lock Screen Protection', () => {

    afterEach(() => {
        cleanup()
        localStorage.clear()
    })

    it('shows lock screen by default on first load', async () => {
        render(
            <AuthProvider>
                <div data-testid="protected-content">Protected App Content</div>
            </AuthProvider>
        )

        // Should see Lock Screen
        expect(screen.getByText('Helix OS')).toBeDefined()
        // Should NOT see protected content
        expect(screen.queryByTestId('protected-content')).toBeNull()
    })

    it('unlocks with correct password', async () => {
        render(
            <AuthProvider>
                <div data-testid="protected-content">Protected App Content</div>
            </AuthProvider>
        )

        const input = screen.getByPlaceholderText('Enter system access code...')
        fireEvent.change(input, { target: { value: 'HelixOS2026' } })

        fireEvent.click(screen.getByText('Unlock System'))

        // Wait for unlock
        await waitFor(() => {
            expect(screen.getByTestId('protected-content')).toBeDefined()
        }, { timeout: 3000 })
    })

    it('denies access with wrong password', async () => {
        render(
            <AuthProvider>
                <div data-testid="protected-content">Protected App Content</div>
            </AuthProvider>
        )

        const input = screen.getByPlaceholderText('Enter system access code...')
        fireEvent.change(input, { target: { value: 'wrongpass' } })

        fireEvent.click(screen.getByText('Unlock System'))

        await waitFor(() => {
            expect(screen.getByText('Access denied. Invalid security code.')).toBeDefined()
        })

        expect(screen.queryByTestId('protected-content')).toBeNull()
    })

    it('remembers unlocked state', async () => {
        // First session: Unlock
        localStorage.setItem('helix_session_unlocked', 'true')

        render(
            <AuthProvider>
                <div data-testid="protected-content">Protected App Content</div>
            </AuthProvider>
        )

        // Should go straight to content
        expect(screen.getByTestId('protected-content')).toBeDefined()
        expect(screen.queryByPlaceholderText('Enter system access code...')).toBeNull()
    })
})
