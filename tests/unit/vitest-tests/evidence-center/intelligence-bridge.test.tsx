/** @vitest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IntelligenceBridge } from '@/components/features/evidence-center/IntelligenceBridge';
import React from 'react';
import * as notebookActions from '@/lib/actions/research/native-notebook-actions';

// Mock the actions
vi.mock('@/lib/actions/research/native-notebook-actions', () => ({
  listNativeNotebooks: vi.fn(),
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock the Dialog components
vi.mock('@/components/atomic/dialog', () => ({
  Dialog: ({ children, open }: any) => open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div data-testid="dialog-content">{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <div>{children}</div>,
  DialogDescription: ({ children }: any) => <div>{children}</div>,
}));

describe('IntelligenceBridge - Ralph Loop Verification', () => {
  const mockNotebooks = [
    {
      id: 'nb-1',
      name: 'Oncology Vault',
      findings: [
        { id: 'f-1', title: 'NSCLC Population Study', findings: 'Analysis of stage IV patients.', source: 'PubMed' }
      ],
      wikiSections: [
        { id: 's-1', title: 'Primary Outcome Hypothesis', content: 'Expected endpoint is PFS.' }
      ]
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (notebookActions.listNativeNotebooks as any).mockResolvedValue({
      success: true,
      data: mockNotebooks
    });
  });

  it('renders research intelligence from the vault', async () => {
    render(
      <IntelligenceBridge 
        isOpen={true} 
        onClose={() => {}} 
        onImportConcept={() => {}} 
      />
    );

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText(/NSCLC Population Study/i)).toBeTruthy();
      expect(screen.getByText(/Primary Outcome Hypothesis/i)).toBeTruthy();
    });
  });

  it('triggers import callback with correctly mapped data', async () => {
    const onImportConcept = vi.fn();
    render(
      <IntelligenceBridge 
        isOpen={true} 
        onClose={() => {}} 
        onImportConcept={onImportConcept} 
      />
    );

    await waitFor(() => {
      const importButtons = screen.getAllByText(/Import/i);
      fireEvent.click(importButtons[0]); // Click first import
    });

    expect(onImportConcept).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Primary Outcome Hypothesis',
      type: 'concept'
    }));
  });

  it('allows searching within the intelligence bridge', async () => {
    render(
      <IntelligenceBridge 
        isOpen={true} 
        onClose={() => {}} 
        onImportConcept={() => {}} 
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/NSCLC Population Study/i)).toBeTruthy();
    });

    const searchInput = screen.getByPlaceholderText(/Search Knowledge Base/i);
    fireEvent.change(searchInput, { target: { value: 'Outcome' } });

    // Population study should be filtered out
    expect(screen.queryByText(/NSCLC Population Study/i)).toBeNull();
    // Hypothesis should still be there
    expect(screen.getByText(/Primary Outcome Hypothesis/i)).toBeTruthy();
  });
});
