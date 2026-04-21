import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DataSandbox } from '@/components/features/evidence-center/data-sandbox';
import React from 'react';

// Mock useToast
vi.mock('@/components/atomic/toast', () => ({
  useToast: () => ({
    showToast: vi.fn(),
  }),
}));

describe('DataSandbox UI Modernization', () => {
  it('renders with premium Code Forge aesthetics', () => {
    const { container } = render(<DataSandbox {...({} as any)} />);
    
    // Check for premium container classes
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer.className).toContain('rounded-[2.5rem]');
    expect(mainContainer.className).toContain('shadow-premium');
    expect(mainContainer.className).toContain('bg-slate-50');
    
    // Check for the high-impact header
    const header = screen.getByRole('heading', { name: /Data Sandbox/i });
    expect(header.className).toContain('font-black');
    expect(header.className).toContain('italic');
    expect(header.className).toContain('uppercase');
  });

  it('contains the background texture overlay', () => {
    const { container } = render(<DataSandbox {...({} as any)} />);
    const texture = container.querySelector('.absolute.inset-0.pointer-events-none');
    expect(texture).toBeTruthy();
    expect(texture?.className).toContain('bg-[radial-gradient');
  });

  it('renders the "Invoke Engine" button with premium styling', () => {
    render(<DataSandbox {...({} as any)} />);
    const button = screen.getAllByRole('button', { name: /Invoke Engine/i })[0];
    expect(button.className).toContain('bg-indigo-600');
    expect(button.className).toContain('rounded-[2rem]');
    expect(button.className).toContain('shadow-2xl');
    expect(button.className).toContain('font-black');
  });

  it('renders the Datasets panel with modern geometry', () => {
    render(<DataSandbox {...({} as any)} />);
    const datasetsHeader = screen.getAllByText(/Active Assets/i)[0];
    const panel = datasetsHeader.closest('.rounded-\\[3rem\\]');
    expect(panel).toBeTruthy();
    expect(panel?.className).toContain('shadow-premium');
  });
});
