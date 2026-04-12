'use client';

import React, { useState, useEffect } from 'react';
import ResearchWorkspace from '@/components/research-notebook/layout/ResearchWorkspace';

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
      {/* Placeholder content - to be filled by actual tab implementations */}
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Research Workspace</h2>
          <p className="text-muted-foreground">
            {activeNotebookId
              ? `Active notebook: ${mockNotebooks.find(n => n.id === activeNotebookId)?.name}`
              : 'Select a notebook from the sidebar to begin'}
          </p>
        </div>
      </div>
    </ResearchWorkspace>
  );
}
