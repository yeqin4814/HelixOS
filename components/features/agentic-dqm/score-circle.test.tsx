import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ScoreCircle } from './score-circle';
import { toScore } from '@/packages/core/agents/src/agentic-dqm/types';

describe('ScoreCircle', () => {
    it('renders the target score', () => {
        const score = toScore(85);
        render(<ScoreCircle score={score} verdict="FIT" />);
        // screen.getByText throws if not found, fulfilling the requirement
        const scoreElement = screen.getByText('85');
        expect(scoreElement).toBeDefined();
    });

    it('renders the correct verdict badge', () => {
        const score = toScore(40);
        render(<ScoreCircle score={score} verdict="UNFIT" />);
        const verdictElement = screen.getByText('UNFIT');
        expect(verdictElement).toBeDefined();
    });

    it('contains the SVG for the circular progress', () => {
        const score = toScore(100);
        const { container } = render(<ScoreCircle score={score} verdict="FIT" />);
        const svg = container.querySelector('svg');
        expect(svg).not.toBeNull();
    });
});
