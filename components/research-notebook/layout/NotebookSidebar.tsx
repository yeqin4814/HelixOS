'use client'

import React from 'react'

interface NotebookSidebarProps {
  notebooks: Array<{ id: string; name: string }>
  activeId: string | null
  onSelect: (id: string) => void
  onCollapse: (collapsed: boolean) => void
  isCollapsed: boolean
}

export default function NotebookSidebar({
  notebooks,
  activeId,
  onSelect,
  onCollapse,
  isCollapsed,
}: NotebookSidebarProps) {
  return (
    <div className="flex flex-col gap-2 p-4" data-testid="notebook-sidebar">
      <button
        onClick={() => onCollapse(!isCollapsed)}
        className="px-2 py-1 text-xs"
        data-testid="sidebar-toggle"
      >
        {isCollapsed ? 'Expand' : 'Collapse'}
      </button>
      {!isCollapsed && (
        <div className="flex flex-col gap-1">
          {notebooks.map((nb) => (
            <button
              key={nb.id}
              onClick={() => onSelect(nb.id)}
              className={`px-2 py-1 text-sm text-left ${activeId === nb.id ? 'bg-primary text-white' : ''}`}
              data-testid={`notebook-${nb.id}`}
            >
              {nb.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
