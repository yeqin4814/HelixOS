"use client"

import { useState, useEffect, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { ResearchWorkspace } from '@/components/features/research-notebook/layout/ResearchWorkspace';
import { listNativeNotebooks, createNativeNotebook } from '@/lib/actions/research/native-notebook-actions';
import { listScreeningState } from '@/lib/actions/research/screening-actions';
import { generateSynthesis } from '@/lib/actions/research/synthesis-agent-actions';
import { updateWikiSection, deleteWikiSection } from '@/lib/actions/research/wiki-actions';
import { sendNotebookChatMessage } from '@/lib/actions/research/chat-agent-actions';
import { ResearchNotebook, WikiSection } from '@helix/core-domain';
import { NewNotebookDialog } from '@/components/features/research-notebook/NewNotebookDialog';
import { useFeedback } from '@/lib/hooks/use-feedback';
import { InlineStatus } from '@/components/atomic/inline-status';
import { ResearchLayoutProvider, useResearchLayout } from '@/components/features/research-notebook/context/ResearchLayoutContext';
import { ErrorBoundary } from '@/components/features/research-notebook/ErrorBoundary';
import { normalizeScreeningDecisionForStore, useScreeningStore } from '@/lib/stores/screening-store';
import { useAuth } from "@helix/auth";
import { useRouter } from 'next/navigation';

const tabLoadingFallback = (
  <div className="h-full w-full rounded-xl bg-muted/30 animate-pulse" aria-label="Loading notebook tab" />
);

const DiscoverTab = dynamic(
  () => import('@/components/features/research-notebook/tabs/DiscoverTab').then((mod) => mod.DiscoverTab),
  {
    ssr: false,
    loading: () => tabLoadingFallback,
  },
);

const ReviewTab = dynamic(
  () => import('@/components/features/research-notebook/tabs/ReviewTab').then((mod) => mod.ReviewTab),
  {
    ssr: false,
    loading: () => tabLoadingFallback,
  },
);

const SynthesizeTab = dynamic(
  () => import('@/components/features/research-notebook/tabs/SynthesizeTab').then((mod) => mod.SynthesizeTab),
  {
    ssr: false,
    loading: () => tabLoadingFallback,
  },
);

function ResearchNotebookContent() {
  const { isScientist, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const shouldBlockWorkspace = isAuthLoading || !isScientist;

  useEffect(() => {
    if (!isAuthLoading && !isScientist) {
      router.replace('/home');
    }
  }, [isScientist, isAuthLoading, router]);

  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);
  const [notebooks, setNotebooks] = useState<ResearchNotebook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewNotebookDialogOpen, setIsNewNotebookDialogOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);

  const { state, isHydrated, setActiveTab } = useResearchLayout();
  const setScreeningState = useScreeningStore((store) => store.setScreeningState);
  const feedback = useFeedback();

  const fetchNotebooks = useCallback(async () => {
    if (shouldBlockWorkspace) {
      return;
    }

    // Only set loading if not already loading to avoid redundant sync state update in effect
    setIsLoading(prev => (prev ? prev : true));
    try {
      const result = await listNativeNotebooks();
      if (result.success && result.data) {
        setNotebooks(result.data as ResearchNotebook[]);
      }
    } catch (error) {
      console.error('Failed to fetch notebooks:', error);
    } finally {
      setIsLoading(false);
    }
  }, [shouldBlockWorkspace]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotebooks();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchNotebooks]);

  // Handle auto-selection of first notebook
  useEffect(() => {
    if (notebooks.length > 0 && !activeNotebookId) {
      // Defer to avoid "set state in effect" warning during mount
      const timer = setTimeout(() => {
        setActiveNotebookId(notebooks[0].id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [notebooks, activeNotebookId]);

  useEffect(() => {
    let cancelled = false;

    if (!activeNotebookId) {
      setScreeningState([]);
      return () => {
        cancelled = true;
      };
    }

    listScreeningState(activeNotebookId)
      .then((result) => {
        if (cancelled) {
          return;
        }

        if (!result.success || !result.data) {
          setScreeningState([]);
          return;
        }

        setScreeningState((result.data.decisions ?? []).map(normalizeScreeningDecisionForStore));
      })
      .catch(() => {
        if (!cancelled) {
          setScreeningState([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeNotebookId, setScreeningState]);

  const [workbenchView, setWorkbenchView] = useState<'grid' | 'graph'>('grid');
  
  const handleCreateNotebook = useCallback(async (name: string, description?: string) => {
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
  }, [feedback, fetchNotebooks]);

  const activeTab = state.activeTab;

  const activeNotebook = useMemo(() => {
    return notebooks.find(n => n.id === activeNotebookId);
  }, [notebooks, activeNotebookId]);

  const [isThinking, setIsThinking] = useState(false);

  const handleSynthesize = useCallback(async () => {
    if (!activeNotebookId) return;
    setIsThinking(true);
    try {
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
  }, [activeNotebookId, feedback, fetchNotebooks]);

  const handleUpdateWikiSection = useCallback(async (notebookId: string, section: Partial<WikiSection>) => {
    try {
      await updateWikiSection({ ...section, notebookId } as any);
      await fetchNotebooks();
      feedback.setSuccess('Wiki updated');
    } catch (error) {
      console.error('Failed to update wiki:', error);
      feedback.setError('Failed to update wiki');
    }
  }, [feedback, fetchNotebooks]);

  const handleDeleteWikiSection = useCallback(async (sectionId: string) => {
    try {
      await deleteWikiSection(sectionId, activeNotebookId || undefined);
      await fetchNotebooks();
      feedback.setSuccess('Section removed');
    } catch (error) {
      console.error('Failed to delete section:', error);
      feedback.setError('Failed to delete section');
    }
  }, [feedback, fetchNotebooks, activeNotebookId]);

  const handleSendMessage = useCallback(async (content: string) => {
    if (!activeNotebookId) return;
    
    const userMsg = { id: Date.now().toString(), role: 'user', content, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    
    try {
      const chatHistory = messages.map(m => ({ role: m.role, content: m.content }));
      
      const result = await sendNotebookChatMessage(activeNotebookId, [...chatHistory, { role: 'user', content }]);
      
      if (result.success && result.data) {
        const assistantMsg = { id: (Date.now() + 1).toString(), role: 'assistant', content: result.data, timestamp: new Date() };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        feedback.setError(result.error || 'Agent failed to respond');
      }
    } catch (error) {
      console.error('Chat error:', error);
      feedback.setError('Failed to send message');
    }
  }, [activeNotebookId, messages, feedback]);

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
            messages={messages}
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
  }, [activeTab, activeNotebookId, isHydrated, isLoading, activeNotebook, notebooks, workbenchView, isThinking, setActiveTab, handleSendMessage, handleSynthesize, handleDeleteWikiSection, handleUpdateWikiSection]);

  if (shouldBlockWorkspace) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">
            Verifying Research Scientist Credentials...
          </p>
        </div>
      </div>
    );
  }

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
        <ErrorBoundary
          fallback={
            <div className="flex h-full items-center justify-center rounded-xl border border-red-200 bg-red-50/60 p-6 text-sm text-red-700">
              Notebook panel failed to render. Use "Try again" to reload this section.
            </div>
          }
        >
          {tabContent}
        </ErrorBoundary>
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
