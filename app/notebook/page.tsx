"use client"

import { useState, useEffect, useMemo, useCallback } from 'react';
import { ResearchWorkspace } from '@/components/features/research-notebook/layout/ResearchWorkspace';
import { listNativeNotebooks, createNativeNotebook } from '@/lib/actions/research/native-notebook-actions';
import { ResearchNotebook } from '@/types/research';
import { NewNotebookDialog } from '@/components/features/research-notebook/NewNotebookDialog';
import { useFeedback } from '@/lib/hooks/use-feedback';
import { InlineStatus } from '@/components/atomic/inline-status';
import { ResearchLayoutProvider, useResearchLayout } from '@/components/features/research-notebook/context/ResearchLayoutContext';

// Import tabs
import { DiscoverTab } from '@/components/features/research-notebook/tabs/DiscoverTab';
import { ReviewTab } from '@/components/features/research-notebook/tabs/ReviewTab';
import { SynthesizeTab } from '@/components/features/research-notebook/tabs/SynthesizeTab';

function ResearchNotebookContent() {
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);
  const [notebooks, setNotebooks] = useState<ResearchNotebook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewNotebookDialogOpen, setIsNewNotebookDialogOpen] = useState(false);
  
  const { state, isHydrated, setActiveTab } = useResearchLayout();
  const feedback = useFeedback();

  const fetchNotebooks = useCallback(async () => {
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
  }, [activeNotebookId]);

  useEffect(() => {
    fetchNotebooks();
  }, [fetchNotebooks]);

  const [workbenchView, setWorkbenchView] = useState<'grid' | 'graph'>('grid');
  
  const handleCreateNotebook = async (name: string, description?: string) => {
    console.log('[RESEARCH_PAGE] Creating notebook:', { name, description });
    try {
      const result = await createNativeNotebook(name, description);
      if (result.success && result.data) {
        feedback.setSuccess('Notebook initialized');
        setIsNewNotebookDialogOpen(false);
        await fetchNotebooks();
        setActiveNotebookId(result.data.id);
      } else {
        feedback.setError(result.error || 'Failed to create notebook');
      }
    } catch (error) {
      console.error('Failed to create notebook:', error);
      feedback.setError('An unexpected error occurred');
    }
  };

  const activeTab = state.activeTab;

  const activeNotebook = useMemo(() => {
    return notebooks.find(n => n.id === activeNotebookId);
  }, [notebooks, activeNotebookId]);

  const [isThinking, setIsThinking] = useState(false);

  const handleSynthesize = async () => {
    if (!activeNotebookId) return;
    setIsThinking(true);
    try {
      const { generateSynthesis } = await import('@/lib/actions/research/synthesis-agent-actions');
      const result = await generateSynthesis(activeNotebookId);
      if (result.success) {
        feedback.setSuccess('Synthesis complete');
        await fetchNotebooks();
      } else {
        feedback.setError(result.error || 'Synthesis failed');
      }
    } catch (error) {
      console.error('Synthesis error:', error);
      feedback.setError('Synthesis failed');
    } finally {
      setIsThinking(false);
    }
  };

  const handleUpdateWikiSection = async (notebookId: string, section: any) => {
    try {
      const { WikiRepository } = await import('@/lib/actions/research/wiki-repository');
      if (section.id) {
        await WikiRepository.updateSection(notebookId, section.id, section);
      } else {
        await WikiRepository.createSection(notebookId, section);
      }
      await fetchNotebooks();
      feedback.setSuccess('Wiki updated');
    } catch (error) {
      console.error('Failed to update wiki:', error);
      feedback.setError('Failed to update wiki');
    }
  };

  const handleDeleteWikiSection = async (sectionId: string) => {
    try {
      const { WikiRepository } = await import('@/lib/actions/research/wiki-repository');
      await WikiRepository.deleteSection(sectionId);
      await fetchNotebooks();
      feedback.setSuccess('Section removed');
    } catch (error) {
      console.error('Failed to delete section:', error);
      feedback.setError('Failed to delete section');
    }
  };

  const handleSendMessage = async (content: string) => {
    // Chat logic would go here, for now we just log
    console.log('[RESEARCH_CHAT] Sending message:', content);
  };

  const tabContent = useMemo(() => {
    if (!isHydrated || isLoading) {
      return null;
    }

    const nbId = activeNotebookId || undefined;

    switch (activeTab) {
      case 'discover':
        return <DiscoverTab notebookId={nbId} onNewNotebook={() => setIsNewNotebookDialogOpen(true)} />;
      case 'review':
        return (
          <ReviewTab
            activeNotebook={activeNotebook}
            notebooks={notebooks}
            selectFinding={() => {}} // Stub for now
            workbenchView={workbenchView}
            setWorkbenchView={setWorkbenchView}
            onNavigateToSynthesize={() => setActiveTab('synthesize')}
            onNavigateToDiscover={() => setActiveTab('discover')}
          />
        );
      case 'synthesize':
        return (
          <SynthesizeTab
            activeNotebook={activeNotebook}
            activeNotebookId={activeNotebookId}
            synthesisResults={[]}
            messages={[]}
            handleSendMessage={handleSendMessage}
            handleSynthesize={handleSynthesize}
            handleWikiAgentAction={() => {}}
            handleDeleteWikiSection={handleDeleteWikiSection}
            handleUpdateWikiSection={handleUpdateWikiSection}
            onNavigateToDiscover={() => setActiveTab('discover')}
            isThinking={isThinking}
          />
        );
      default:
        return <DiscoverTab notebookId={nbId} onNewNotebook={() => setIsNewNotebookDialogOpen(true)} />;
    }
  }, [activeTab, activeNotebookId, isHydrated, isLoading, activeNotebook, notebooks, workbenchView, isThinking, setActiveTab]);

  if (!isHydrated) {
    return null;
  }

  return (
    <div className="w-full h-full bg-background flex flex-col overflow-hidden relative">
      <InlineStatus feedback={feedback.feedback} />
      <ResearchWorkspace
        activeNotebookId={activeNotebookId || undefined}
        notebooks={notebooks}
        onNotebookSelect={(id) => setActiveNotebookId(id)}
        onNewNotebook={() => {
          console.log('[RESEARCH_PAGE] Plus button clicked');
          setIsNewNotebookDialogOpen(true);
        }}
      >
        {tabContent}
      </ResearchWorkspace>

      <NewNotebookDialog
        open={isNewNotebookDialogOpen}
        onOpenChange={setIsNewNotebookDialogOpen}
        onCreate={handleCreateNotebook}
      />
    </div>
  );
}

export default function ResearchNotebookPage() {
  return (
    <ResearchLayoutProvider>
      <ResearchNotebookContent />
    </ResearchLayoutProvider>
  );
}
