import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { DimensionMetrics } from './dimension-metrics';
import { toScore } from '@/packages/core/agents/src/agentic-dqm/types';

describe('DimensionMetrics', () => {
    const mockScores = {
        timeliness: toScore(80),
        completeness: toScore(90),
        bias: toScore(70),
        granularity: toScore(100),
    };

    it('renders all dimension labels', () => {
        render(<DimensionMetrics dimensionScores={mockScores} />);
        expect(screen.getByText('Timeliness')).toBeDefined();
        expect(screen.getByText('Completeness')).toBeDefined();
        expect(screen.getByText('Bias Representation')).toBeDefined();
        expect(screen.getByText('Granularity Match')).toBeDefined();
    });

    it('renders the correct score values', () => {
        render(<DimensionMetrics dimensionScores={mockScores} />);
        // Use getAllByText as the numbers might appear in progress bar attributes too
        expect(screen.getAllByText(/80/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/90/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/70/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/100/i).length).toBeGreaterThan(0);
    });
});
