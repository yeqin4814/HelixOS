'use client'

import React from 'react'

interface AgentPanelProps {
  onCollapse: (collapsed: boolean) => void
  isCollapsed: boolean
}

export default function AgentPanel({ onCollapse, isCollapsed }: AgentPanelProps) {
  return (
    <div className="flex flex-col gap-2 p-4" data-testid="agent-panel">
      <button
        onClick={() => onCollapse(!isCollapsed)}
        className="px-2 py-1 text-xs"
      >
        {isCollapsed ? 'Show' : 'Hide'}
      </button>
      {!isCollapsed && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Agent Panel</h3>
          <p className="text-xs text-muted-foreground">Research Assistant</p>
        </div>
      )}
    </div>
  )
}
