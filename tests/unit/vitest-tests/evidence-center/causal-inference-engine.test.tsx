import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CausalInferenceEngine } from '@/components/features/evidence-center/causal-inference-engine';
import React from 'react';

// Mock useToast
vi.mock('@/components/atomic/toast', () => ({
  useToast: () => ({
    showToast: vi.fn(),
  }),
}));

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: () => ({ children, ...props }: any) => <div {...props}>{children}</div>
  }),
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock useCausalAnalysis to avoid real DB calls
vi.mock('@/lib/evidence-center/use-causal-analysis', () => ({
  useCausalAnalysis: () => ({
    isRunning: false,
    result: {
      effectSize: 0.72,
      pValue: 0.012,
      confidenceInterval: [0.65, 0.79],
      significance: "Significant"
    },
    runAnalysis: vi.fn(),
  }),
}));

describe('CausalInferenceEngine Workflow', () => {
  it('renders with the Analytic Model Configurator by default', () => {
    render(<CausalInferenceEngine />);
    
    // Check for the Configurator title or parts of it
    expect(screen.queryAllByText(/AI Causal Estimator Registry/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/Execution Preview/i).length).toBeGreaterThan(0);
    
    // Check for variable role labels
    expect(screen.queryAllByText(/Exposure/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/Outcome/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/Confounding/i).length).toBeGreaterThan(0);
  });

  it('renders the "Review Simulation" button in setup mode', () => {
    render(<CausalInferenceEngine />);
    const buttons = screen.queryAllByText(/Review Simulation/i);
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('transitions to simulation view and renders result cards', async () => {
    render(<CausalInferenceEngine />);
    
    // Click 'Review Simulation' to switch views
    const reviewBtn = screen.getAllByTestId('run-analysis-button')[0];
    fireEvent.click(reviewBtn);
    
    // Check for headers in simulation view
    expect(screen.queryAllByText(/Treatment Effect/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/EASL Interpretation/i).length).toBeGreaterThan(0);
    
    // Check for the "Run Model Update" button (newly named)
    expect(reviewBtn.textContent).toContain('Run Model Update');
  });

  it('renders the Hazard Ratio plot with adjusted metrics in simulation view', () => {
    render(<CausalInferenceEngine />);
    fireEvent.click(screen.getAllByTestId('run-analysis-button')[0]);
    
    expect(screen.queryAllByText(/Adjusted Hazard Ratio/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/95% Conf. Interval/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/P-Value/i).length).toBeGreaterThan(0);
  });

  it('contains the background texture overlay', () => {
    const { container } = render(<CausalInferenceEngine />);
    const texture = container.querySelector('.absolute.inset-0.pointer-events-none');
    expect(texture).toBeTruthy();
  });
});
