'use client';

import React, { useState, useEffect } from 'react';
import ResearchWorkspace from '@/components/research-notebook/layout/ResearchWorkspace';
import { DiscoverTab } from '@/components/research-notebook/tabs/DiscoverTab';

// TODO: Replace with actual data fetching
const mockNotebooks = [
  { id: '1', name: 'COVID-19 Research' },
  { id: '2', name: 'Cancer Studies' },
  { id: '3', name: 'Aging Research' },
];

export default function ResearchNotebookPage() {
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);

  useEffect(() => {
    // Set first notebook as default
    if (!activeNotebookId && mockNotebooks.length > 0) {
      setActiveNotebookId(mockNotebooks[0].id);
    }
  }, [activeNotebookId]);

  return (
    <ResearchWorkspace
      activeNotebookId={activeNotebookId}
      notebooks={mockNotebooks}
      onNotebookSelect={setActiveNotebookId}
    >
      {/* DiscoverTab is mounted in the center column */}
      <DiscoverTab notebookId={activeNotebookId || undefined} />
    </ResearchWorkspace>
  );
}

