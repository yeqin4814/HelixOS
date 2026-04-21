import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { SelectionAssistant } from './selection-assistant';
import * as actions from '@/packages/core/agents/src/agentic-dqm/actions';

// Mock the server action
vi.mock('@/packages/core/agents/src/agentic-dqm/actions', () => ({
    runAgenticDQMAction: vi.fn(),
}));

describe('SelectionAssistant', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('renders initial welcome message and suggested actions', () => {
        render(<SelectionAssistant />);
        expect(screen.getByText(/Hello! I am the Quality Broker/i)).toBeDefined();
        // Use regex to find suggested actions
        expect(screen.getByText(/Assess Standard of Care Fit/i)).toBeDefined();
    });

    it('sends message and displays agent response', async () => {
        const mockResponse = {
            agent: 'Broker',
            result: {
                message: 'I have analyzed your request.',
                suggestedActions: ['Action X', 'Action Y'],
                intent: 'ANALYZE'
            },
            timestamp: new Date().toISOString()
        };
        (actions.runAgenticDQMAction as any).mockResolvedValue(mockResponse);

        render(<SelectionAssistant />);

        // Use a more specific selector
        const inputs = screen.getAllByRole('textbox');
        const input = inputs[0];
        const submitBtns = screen.getAllByRole('button', { name: /send/i });
        const submitBtn = submitBtns[0];

        fireEvent.change(input, { target: { value: 'Is this fit for Churn?' } });
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(screen.getByText('I have analyzed your request.')).toBeDefined();
        }, { timeout: 3000 });

        expect(screen.getByText(/Action X/i)).toBeDefined();
        expect(screen.getByText(/Action Y/i)).toBeDefined();
    });

    it('triggers a new message when a suggested action is clicked', async () => {
        (actions.runAgenticDQMAction as any).mockResolvedValue({
            agent: 'Broker',
            result: { message: 'Action triggered', suggestedActions: [] }
        });

        render(<SelectionAssistant />);

        const suggestedAction = screen.getByText(/Assess Standard of Care Fit/i);
        fireEvent.click(suggestedAction);

        await waitFor(() => {
            expect(screen.getByText('Action triggered')).toBeDefined();
        });
    });
});
