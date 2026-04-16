'use client'

import React from 'react'
import { useResearchLayout } from '../context/ResearchLayoutContext'
import ResizableDivider from './ResizableDivider'
import NotebookSidebar from './NotebookSidebar'
import TabBar from './TabBar'
import AgentPanel from './AgentPanel'
import { ResearchNotebook } from '@/types/research'

interface ResearchWorkspaceProps {
  activeNotebookId?: string | null
  notebooks: ResearchNotebook[]
  onNotebookSelect: (notebookId: string) => void
  onNewNotebook?: () => void
  children?: React.ReactNode
}

export function ResearchWorkspace({
  activeNotebookId,
  notebooks,
  onNotebookSelect,
  onNewNotebook,
  children,
}: ResearchWorkspaceProps) {
  const { state, isHydrated, updateColumnWidths, updateCollapseState, setActiveTab } =
    useResearchLayout()

  // Don't render until hydrated to prevent hydration mismatch
  if (!isHydrated) {
    return null
  }

  const { columnWidths, collapseStates, activeTab } = state

  // Calculate actual widths based on collapse states
  const leftWidth = collapseStates.left ? 60 : columnWidths.left
  const rightWidth = collapseStates.right ? 0 : columnWidths.right

  // Handle left divider resize with constraints
  const handleLeftDividerResize = (newWidth: number) => {
    updateColumnWidths({
      ...columnWidths,
      left: Math.max(150, Math.min(400, newWidth)),
    })
  }

  // Handle right divider resize with constraints
  const handleRightDividerResize = (newWidth: number) => {
    updateColumnWidths({
      ...columnWidths,
      right: Math.max(280, Math.min(600, newWidth)),
    })
  }

  // Handle left sidebar collapse
  const handleLeftSidebarCollapse = (collapsed: boolean) => {
    updateCollapseState('left', collapsed)
  }

  // Handle right sidebar collapse
  const handleRightSidebarCollapse = (collapsed: boolean) => {
    updateCollapseState('right', collapsed)
  }

  return (
    <main className="flex h-full w-full overflow-hidden bg-background">
      {/* Left Sidebar */}
      <div style={{ width: `${leftWidth}px` }} className="flex flex-col border-r border-border/50">
        <NotebookSidebar
          notebooks={notebooks}
          activeNotebookId={activeNotebookId ?? null}
          onSelect={onNotebookSelect}
          onNewNotebook={onNewNotebook}
          onCollapse={handleLeftSidebarCollapse}
          isCollapsed={collapseStates.left}
        />
      </div>

      {/* Left Divider */}
      <ResizableDivider
        position="left"
        currentWidth={columnWidths.left}
        onResize={handleLeftDividerResize}
        minWidth={150}
        maxWidth={400}
      />

      {/* Center Workspace */}
      <div className="flex flex-1 flex-col min-w-[400px] overflow-hidden">
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>

      {/* Right Divider - only show if right sidebar is not collapsed */}
      {!collapseStates.right && (
        <ResizableDivider
          position="right"
          currentWidth={columnWidths.right}
          onResize={handleRightDividerResize}
          minWidth={280}
          maxWidth={600}
        />
      )}

      {/* Right Sidebar */}
      {rightWidth > 0 && activeNotebookId && (
        <div style={{ width: `${rightWidth}px` }} className="flex flex-col border-l border-border/50">
          <AgentPanel 
            notebookId={activeNotebookId} 
            onCollapse={handleRightSidebarCollapse} 
            isCollapsed={collapseStates.right} 
          />
        </div>
      )}
    </main>
  )
}
