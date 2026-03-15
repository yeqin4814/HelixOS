import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CausalInferenceEngine } from '@/components/domain/evidence-center/causal-inference-engine';
import React from 'react';

// Mock useToast
vi.mock('@/components/ui/toast', () => ({
  useToast: () => ({
    showToast: vi.fn(),
  }),
}));

describe('CausalInferenceEngine UI Modernization', () => {
  it('renders with premium Code Forge aesthetics', () => {
    const { container } = render(<CausalInferenceEngine />);
    
    // Check for premium container classes
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer.className).toContain('rounded-[2.5rem]');
    expect(mainContainer.className).toContain('shadow-premium');
    expect(mainContainer.className).toContain('bg-slate-50');
    
    // Check for the high-impact header
    const header = screen.getByRole('heading', { name: /Causal/i });
    expect(header.className).toContain('font-black');
    expect(header.className).toContain('italic');
    expect(header.className).toContain('uppercase');
    expect(header.className).toContain('text-slate-900');
  });

  it('contains the background texture overlay', () => {
    const { container } = render(<CausalInferenceEngine />);
    const texture = container.querySelector('.absolute.inset-0.pointer-events-none');
    expect(texture).toBeTruthy();
    expect(texture?.className).toContain('bg-[radial-gradient');
  });

  it('renders the "Invoke Emulation" button with premium styling', () => {
    render(<CausalInferenceEngine />);
    const button = screen.getAllByText(/Invoke Emulation/i)[0];
    const buttonEl = button.closest('button');
    expect(buttonEl?.className).toContain('bg-indigo-600');
    expect(buttonEl?.className).toContain('rounded-[3rem]');
    expect(buttonEl?.className).toContain('shadow-2xl');
    expect(buttonEl?.className).toContain('font-black');
  });

  it('renders the Hazard Ratio plot container with premium styling', () => {
    render(<CausalInferenceEngine />);
    const plotTitle = screen.getAllByText(/Treatment Effect Manifest/i)[0];
    const plotContainer = plotTitle.closest('.rounded-\\[4rem\\]');
    expect(plotContainer).toBeTruthy();
    expect(plotContainer?.className).toContain('shadow-premium');
    expect(plotContainer?.className).toContain('bg-white');
  });

  it('renders the EASL Interpretation card with distinctive styling', () => {
    render(<CausalInferenceEngine />);
    const easlTitle = screen.getAllByText(/EASL Interpretation/i)[0];
    const card = easlTitle.closest('.rounded-\\[4rem\\]');
    expect(card).toBeTruthy();
    expect(card?.className).toContain('bg-amber-50');
    expect(card?.className).toContain('border-amber-200');
  });
});
