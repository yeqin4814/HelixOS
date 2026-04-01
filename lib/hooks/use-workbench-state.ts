"use client"

import { useState, useCallback } from "react"
import { FindingCard, Message, SynthesisInsight } from "@/types/research"

export function useWorkbenchState() {
  // Sidebar visibility
  const [isSourcesOpen, setIsSourcesOpen] = useState(true)
  const [isIntelligenceOpen, setIsIntelligenceOpen] = useState(false)
  
  // Selection/Focus state
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedFinding, setSelectedFinding] = useState<FindingCard | null>(null)
  
  // View states
  const [sourcesMode, setSourcesMode] = useState<'scout' | 'upload'>('scout')
  const [workbenchView, setWorkbenchView] = useState<'grid' | 'graph'>('grid')
  const [focusMode, setFocusMode] = useState<'standard' | 'immersion'>('standard')
  
  // Activity states
  const [isSearching, setIsSearching] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  
  // Modals
  const [isNewNotebookDialogOpen, setIsNewNotebookDialogOpen] = useState(false)
  
  // Content states
  const [messages, setMessages] = useState<Message[]>([])
  const [synthesisResults, setSynthesisResults] = useState<SynthesisInsight[]>([])

  const toggleSources = useCallback(() => setIsSourcesOpen(prev => !prev), [])
  const toggleIntelligence = useCallback(() => setIsIntelligenceOpen(prev => !prev), [])
  
  const toggleSelection = useCallback((id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }, [])

  const addMessage = useCallback((msg: Message) => {
    setMessages(prev => [...prev, msg])
  }, [])

  const updateMessage = useCallback((id: string, content: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content } : m))
  }, [])

  return {
    // Sidebar
    isSourcesOpen,
    setIsSourcesOpen,
    toggleSources,
    isIntelligenceOpen,
    setIsIntelligenceOpen,
    toggleIntelligence,
    
    // View/Mode
    sourcesMode,
    setSourcesMode,
    workbenchView,
    setWorkbenchView,
    focusMode,
    setFocusMode,
    
    // Activity
    isSearching,
    setIsSearching,
    isThinking,
    setIsThinking,
    
    // Selection
    selectedIds,
    setSelectedIds,
    toggleSelection,
    selectedFinding,
    setSelectedFinding,
    
    // Modals
    isNewNotebookDialogOpen,
    setIsNewNotebookDialogOpen,
    
    // Content
    messages,
    setMessages,
    addMessage,
    updateMessage,
    synthesisResults,
    setSynthesisResults
  }
}
