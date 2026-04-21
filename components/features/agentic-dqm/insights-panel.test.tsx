import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { InsightsPanel } from './insights-panel';

describe('InsightsPanel', () => {
    const reasoning = [
        'Observation A: verified high fidelity',
        'Observation B: potential drift detected'
    ];
    const risks = [
        'Risk 1: missing data',
        'Risk 2: skewed distribution'
    ];

    it('renders reasoning items', () => {
        render(<InsightsPanel reasoning={reasoning} risks={risks} />);
        expect(screen.getAllByText(/Observation A/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Observation B/i).length).toBeGreaterThan(0);
    });

    it('renders critical risks', () => {
        render(<InsightsPanel reasoning={reasoning} risks={risks} />);
        expect(screen.getAllByText(/Risk 1/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Risk 2/i).length).toBeGreaterThan(0);
    });

    it('renders correctly even with empty arrays', () => {
        render(<InsightsPanel reasoning={[]} risks={[]} />);
        expect(screen.getAllByText(/Reasoning/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Critical Risks/i).length).toBeGreaterThan(0);
    });
});
