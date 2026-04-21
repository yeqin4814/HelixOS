import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { StudyCanvas } from '@/components/features/evidence-center/study-canvas';
import React from 'react';
import { cleanup } from '@testing-library/react';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

describe('StudyCanvas UI Modernization', () => {
  const mockProps = {
    stakeholderMode: 'regulator' as const,
    config: {
      objectiveTitle: 'Oncology RWE'
    },
    setActiveWorkflowElement: vi.fn(),
    ...({} as any)
  };

  afterEach(() => {
    cleanup();
  });

  it('renders with premium Code Forge design studio aesthetics', () => {
    const { container } = render(<StudyCanvas {...mockProps} />);
    const header = container.querySelector('h2');
    expect(header?.className).toContain('text-8xl');
  });

  it('renders the Operational Blueprint Tracker with premium geometry', () => {
    const { getByTestId } = render(<StudyCanvas {...mockProps} />);
    const blueprintContainer = getByTestId('blueprint-tracker');
    expect(blueprintContainer).toBeTruthy();
    expect(blueprintContainer.className).toContain('shadow-premium');
  });

  it('renders Phase cards with large-scale geometry', () => {
    const { getAllByText } = render(<StudyCanvas {...mockProps} />);
    const phaseLabel = getAllByText(/Phase 01/i)[0];
    const phaseCard = phaseLabel.closest('.rounded-\\[2\\.5rem\\]');
    expect(phaseCard).toBeTruthy();
  });

  it('contains the PICO cards and handles clicks', () => {
    const { getByTestId } = render(<StudyCanvas {...mockProps} />);
    const populationCard = getByTestId('pico-population-card');
    expect(populationCard).toBeTruthy();
    
    fireEvent.click(populationCard);
    expect(mockProps.setActiveWorkflowElement).toHaveBeenCalledWith('population');
  });

  it('renders the CTA section with modern geometry', () => {
    const { getByTestId } = render(<StudyCanvas {...mockProps} />);
    const ctaCard = getByTestId('engine-cta');
    expect(ctaCard).toBeTruthy();
    expect(ctaCard.className).toContain('bg-indigo-600');
  });
});
