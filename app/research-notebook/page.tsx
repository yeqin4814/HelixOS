'use client';

import { useState, useEffect, useMemo } from 'react';
import ResearchWorkspace from '@/components/research-notebook/layout/ResearchWorkspace';
import { DiscoverTab } from '@/components/research-notebook/tabs/DiscoverTab';
import { ReviewTab } from '@/components/research-notebook/tabs/ReviewTab';
import { SynthesizeTab } from '@/components/research-notebook/tabs/SynthesizeTab';
import { useLayoutState } from '@/components/research-notebook/hooks/useLayoutState';
import { listNativeNotebooks, createNativeNotebook } from '@/lib/actions/research/native-notebook-actions';
import { ResearchNotebook } from '@/types/research';
import { NewNotebookDialog } from '@/components/notebook/NewNotebookDialog';

export default function ResearchNotebookPage() {
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);
  const [notebooks, setNotebooks] = useState<ResearchNotebook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewNotebookDialogOpen, setIsNewNotebookDialogOpen] = useState(false);
  const [workbenchView, setWorkbenchView] = useState<'grid' | 'graph'>('grid');
  const { state, isHydrated } = useLayoutState();

  const fetchNotebooks = async () => {
    setIsLoading(true);
    try {
      const result = await listNativeNotebooks();
      if (result.success && result.data) {
        setNotebooks(result.data);
        if (result.data.length > 0 && !activeNotebookId) {
          setActiveNotebookId(result.data[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch notebooks:', error);
    } finally {
      setIsLoading(false);
    }
  useEffect(() => {
    fetchNotebooks();
  }, []);

  const handleCreateNotebook = async (name: string, description: string) => {
    try {
      const result = await createNativeNotebook(name, description);
      if (result.success && result.data) {
        await fetchNotebooks();
        setActiveNotebookId(result.data.id);
        setIsNewNotebookDialogOpen(false);
      }
    } catch (error) {
      console.error('Failed to create notebook:', error);
    }
  };
  const activeTab = state.activeTab;

  // Get the active notebook object
  const activeNotebook = useMemo(() => {
    return notebooks.find(n => n.id === activeNotebookId);
  }, [notebooks, activeNotebookId]);

  // Render appropriate tab content based on activeTab
  const tabContent = useMemo(() => {
    if (!isHydrated || isLoading) {
      return null;
    }

    switch (activeTab) {
      case 'discover':
        return <DiscoverTab notebookId={activeNotebookId || undefined} />;
      case 'review':
        return (
          <ReviewTab
            activeNotebook={activeNotebook}
            notebooks={notebooks}
            selectFinding={() => {}}
            workbenchView={workbenchView}
            setWorkbenchView={setWorkbenchView}
            onNavigateToSynthesize={() => {}}
            onNavigateToDiscover={() => {}}
          />
        );
      case 'synthesize':
        return (
          <SynthesizeTab
            activeNotebook={activeNotebook}
            activeNotebookId={activeNotebookId}
            handleSynthesize={() => {}}
            handleWikiAgentAction={() => {}}
            handleDeleteWikiSection={() => {}}
            handleUpdateWikiSection={() => {}}
            isThinking={false}
            synthesisResults={[]}
            messages={[]}
            handleSendMessage={() => {}}
            onNavigateToDiscover={() => {}}
          />
        );
      default:
        return <DiscoverTab notebookId={activeNotebookId || undefined} />;
    }
  }, [activeTab, activeNotebookId, activeNotebook, notebooks, isHydrated, isLoading, workbenchView]);

  return (
    <>
      <ResearchWorkspace
        activeNotebookId={activeNotebookId}
        notebooks={notebooks}
        onNotebookSelect={setActiveNotebookId}
        onNewNotebook={() => setIsNewNotebookDialogOpen(true)}
      >
        {tabContent}
      </ResearchWorkspace>

      <NewNotebookDialog
        open={isNewNotebookDialogOpen}
        onOpenChange={setIsNewNotebookDialogOpen}
        onCreate={handleCreateNotebook}
      />
    </>
  );
}
