import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Header } from '@/components/shell/header';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useAuth } from '@/components/auth-context';
// Mock useAuth
vi.mock('@/components/auth-context', () => ({
    useAuth: vi.fn()
}));
// Mock Next.js router
vi.mock('next/navigation', () => ({
    useRouter: vi.fn(() => ({
        push: vi.fn(),
    })),
}));
// Mock SidebarProvider context
vi.mock('@/components/shell/sidebar-context', () => ({
    useSidebar: vi.fn(() => ({
        isCollapsed: false,
        setIsCollapsed: vi.fn(),
        toggleSidebar: vi.fn(),
        isMobile: false,
    })),
    SidebarProvider: ({ children }) => children
}));
// Mock Utils
vi.mock('@/lib/utils', () => ({
    cn: (...inputs) => inputs.join(' ')
}));
// Mock ScrollIntoView (Lucide/Radix sometimes triggers this)
window.HTMLElement.prototype.scrollIntoView = vi.fn();
describe('Header Role Switching', () => {
    const mockSetRole = vi.fn();
    afterEach(() => {
        cleanup();
    });
    beforeEach(() => {
        vi.clearAllMocks();
        useAuth.mockReturnValue({
            isAdmin: false, // Currently Business User
            setRole: mockSetRole,
            user: { email: 'user@helix.os' },
            logout: vi.fn(),
            isLoading: false
        });
    });
    it('switches role directly without password challenge', async () => {
        render(_jsx(Header, {}));
        // Open Menu
        const triggers = screen.getAllByTestId('role-switcher-trigger');
        const trigger = triggers[0];
        fireEvent.click(trigger);
        // Click Management Team from dropdown
        const adminBtn = screen.getByText('Management Team');
        fireEvent.click(adminBtn);
        // Expect setRole to be called IMMEDIATELY
        expect(mockSetRole).toHaveBeenCalledWith('admin');
        // Expect NO password modal
        expect(screen.queryByText('Security Check')).toBeNull();
    });
});
//# sourceMappingURL=header.test.js.map