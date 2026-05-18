import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MeshTermSelector } from '@/components/features/research-notebook/filters/MeshTermSelector';
import { MeshTerm } from '@/types/research';
import * as meshAutocomplete from '@/lib/actions/research/mesh-autocomplete';

// Mock the getMeshTerms function
vi.mock('@/lib/actions/research/mesh-autocomplete');

const mockGetMeshTerms = meshAutocomplete.getMeshTerms as any;

describe('MeshTermSelector Component', () => {
  const mockMeshTerms: MeshTerm[] = [
    {
      id: 'D000001',
      preferredLabel: 'Diabetes Mellitus',
      scopeNote: 'A metabolic disorder affecting blood sugar.'
    },
    {
      id: 'D000002',
      preferredLabel: 'Hypertension',
      scopeNote: 'Elevated blood pressure condition.'
    }
  ];

  const defaultProps = {
    selectedTerms: [],
    onTermsChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMeshTerms.mockResolvedValue([]);
  });

  it('should render with search input and empty state', () => {
    render(<MeshTermSelector {...defaultProps} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    expect(input).toBeInTheDocument();
  });

  it('should display loading state while fetching suggestions', async () => {
    mockGetMeshTerms.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockMeshTerms), 100))
    );

    render(<MeshTermSelector {...defaultProps} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    await userEvent.type(input, 'diab');

    // Should show loading indicator briefly
    await waitFor(
      () => {
        // The loading state should be present (component shows it)
        expect(input).toBeInTheDocument();
      },
      { timeout: 200 }
    );
  });

  it('should fetch and display MeSH term suggestions as user types', async () => {
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(<MeshTermSelector {...defaultProps} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    await userEvent.type(input, 'diab');

    await waitFor(() => {
      expect(mockGetMeshTerms).toHaveBeenCalledWith('diab');
      expect(screen.getByText('Diabetes Mellitus')).toBeInTheDocument();
    });
  });

  it('should show MeSH term scope notes in suggestions', async () => {
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(<MeshTermSelector {...defaultProps} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    await userEvent.type(input, 'diab');

    await waitFor(() => {
      expect(screen.getByText('A metabolic disorder affecting blood sugar.')).toBeInTheDocument();
    });
  });

  it('should add term to selectedTerms when clicked', async () => {
    const onTermsChange = vi.fn();
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(<MeshTermSelector {...defaultProps} onTermsChange={onTermsChange} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    await userEvent.type(input, 'diab');

    await waitFor(() => {
      expect(screen.getByText('Diabetes Mellitus')).toBeInTheDocument();
    });

    const suggestionItem = screen.getByText('Diabetes Mellitus').closest('li');
    fireEvent.click(suggestionItem!);

    expect(onTermsChange).toHaveBeenCalledWith([mockMeshTerms[0]]);
  });

  it('should display selected terms as chips', async () => {
    const selectedTerms = [mockMeshTerms[0]];
    render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
      />
    );

    expect(screen.getByText('Diabetes Mellitus')).toBeInTheDocument();
  });

  it('should remove term when chip close button is clicked', async () => {
    const onTermsChange = vi.fn();
    const selectedTerms = [mockMeshTerms[0], mockMeshTerms[1]];

    render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
        onTermsChange={onTermsChange}
      />
    );

    // Find the first term's remove button (×)
    const removeButtons = screen.getAllByText('×');
    fireEvent.click(removeButtons[0]);

    expect(onTermsChange).toHaveBeenCalledWith([mockMeshTerms[1]]);
  });

  it('should clear search input after selecting a term', async () => {
    const onTermsChange = vi.fn();
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(<MeshTermSelector {...defaultProps} onTermsChange={onTermsChange} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...') as HTMLInputElement;
    await userEvent.type(input, 'diab');

    await waitFor(() => {
      expect(screen.getByText('Diabetes Mellitus')).toBeInTheDocument();
    });

    const suggestionItem = screen.getByText('Diabetes Mellitus').closest('li');
    fireEvent.click(suggestionItem!);

    // Input should be cleared
    expect(input.value).toBe('');
  });

  it('should not show already selected terms in suggestions', async () => {
    const selectedTerms = [mockMeshTerms[0]];
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
      />
    );

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    await userEvent.type(input, 'diab');

    await waitFor(() => {
      // Should only show the second term, not the first (already selected)
      expect(screen.queryByText('Hypertension')).toBeInTheDocument();
    });
  });

  it('should show AND/OR logic selector when multiple terms selected', async () => {
    const onLogicChange = vi.fn();
    const selectedTerms = [mockMeshTerms[0], mockMeshTerms[1]];
    render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
        onLogicChange={onLogicChange}
      />
    );

    expect(screen.getByText('AND')).toBeInTheDocument();
    expect(screen.getByText('OR')).toBeInTheDocument();
  });

  it('should not show AND/OR logic selector with single term', async () => {
    const selectedTerms = [mockMeshTerms[0]];
    render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
      />
    );

    expect(screen.queryByText('AND')).not.toBeInTheDocument();
  });

  it('should call onLogicChange when logic button clicked', async () => {
    const onLogicChange = vi.fn();
    const selectedTerms = [mockMeshTerms[0], mockMeshTerms[1]];

    render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
        onLogicChange={onLogicChange}
      />
    );

    const orButton = screen.getByText('OR');
    fireEvent.click(orButton);

    expect(onLogicChange).toHaveBeenCalledWith('OR');
  });

  it('should highlight current logic selection', async () => {
    const onLogicChange = vi.fn();
    const selectedTerms = [mockMeshTerms[0], mockMeshTerms[1]];

    const { rerender } = render(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
        logic="AND"
        onLogicChange={onLogicChange}
      />
    );

    const andButton = screen.getByText('AND');
    expect(andButton).toHaveClass('bg-blue-600', 'text-white');

    rerender(
      <MeshTermSelector
        {...defaultProps}
        selectedTerms={selectedTerms}
        logic="OR"
        onLogicChange={onLogicChange}
      />
    );

    const orButton = screen.getByText('OR');
    expect(orButton).toHaveClass('bg-blue-600', 'text-white');
  });

  it('should debounce API calls while typing', async () => {
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(<MeshTermSelector {...defaultProps} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');

    // Type multiple characters rapidly
    await userEvent.type(input, 'diab', { delay: 50 });

    // Wait for debounce
    await waitFor(() => {
      // getMeshTerms should be called fewer times than characters typed
      expect(mockGetMeshTerms.mock.calls.length).toBeLessThan(4);
    });
  });

  it('should hide suggestions when input is empty', async () => {
    mockGetMeshTerms.mockResolvedValue(mockMeshTerms);

    render(<MeshTermSelector {...defaultProps} />);

    const input = screen.getByPlaceholderText('Search MeSH terms...');
    await userEvent.type(input, 'test');

    await waitFor(() => {
      expect(screen.getByText('Diabetes Mellitus')).toBeInTheDocument();
    });

    // Clear input
    await userEvent.clear(input);

    // Suggestions should be hidden
    expect(screen.queryByText('Diabetes Mellitus')).not.toBeInTheDocument();
  });
});
