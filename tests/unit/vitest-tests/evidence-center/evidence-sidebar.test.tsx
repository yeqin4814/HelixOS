/** @vitest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { EvidenceSidebar } from '@/components/features/evidence-center/evidence-sidebar';
import React from 'react';
import { cleanup } from '@testing-library/react';

describe('EvidenceSidebar UI Modernization', () => {
  const mockProps = {
    activeTab: 'canvas' as const,
    setActiveTab: vi.fn(),
    stakeholderConfig: {
      label: 'Trial Emulation',
      type: 'regulator'
    },
    onSwitchFocus: vi.fn(),
    onBackToPortfolio: vi.fn(),
  };

  afterEach(() => {
    cleanup();
  });

  it('renders with premium Code Forge navigation aesthetics', () => {
    const { container } = render(<EvidenceSidebar {...mockProps} />);
    
    // Sidebar container should have shadow-premium and refined geometry
    const sidebar = container.firstChild as HTMLElement;
    expect(sidebar.className).toContain('shadow-premium');
    expect(sidebar.className).toContain('backdrop-blur-3xl');
    expect(sidebar.className).toContain('w-72');
    
    // Check for high-impact section headers
    const sectionHeaders = screen.getAllByRole('heading', { level: 2 });
    expect(sectionHeaders[0].className).toContain('font-black');
    expect(sectionHeaders[0].className).toContain('italic');
    expect(sectionHeaders[0].className).toContain('uppercase');
  });

  it('contains the "Study Canvas" tab with active premium styling', () => {
    const { getByTestId } = render(<EvidenceSidebar {...mockProps} />);
    const tab = getByTestId('tab-canvas');
    expect(tab.className).toContain('rounded-[1.8rem]');
    expect(tab.className).toContain('font-black');
    expect(tab.className).toContain('italic');
    // Active tab indicator (bg-primary or similar)
    expect(tab.className).toMatch(/bg-(indigo|warning|emerald|violet|primary)/);
  });

  it('renders agent status items with refined geometry', () => {
    const { getByTestId } = render(<EvidenceSidebar {...mockProps} />);
    const scribeItem = getByTestId('agent-scribe');
    const avatar = scribeItem.querySelector('.font-mono');
    expect(avatar?.className).toContain('rounded-[1.2rem]');
    expect(avatar?.className).toContain('shadow-sm');
  });

  it('renders the Live Population panel with modern elevation', () => {
    const { getByTestId } = render(<EvidenceSidebar {...mockProps} />);
    const panel = getByTestId('live-population-panel');
    expect(panel.className).toContain('rounded-[2.5rem]');
    expect(panel.className).toContain('shadow-inner');
  });
});
