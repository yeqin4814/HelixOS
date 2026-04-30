'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, MoreVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/atomic/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/atomic/tooltip'

interface NotebookSidebarProps {
  notebooks: Array<{ id: string; name: string }>
  activeNotebookId: string | null
  isCollapsed: boolean
  onCollapse: (collapsed: boolean) => void
  onSelect: (id: string) => void
  onNewNotebook?: () => void
  onContextMenu?: (id: string, action: string) => void
}

export default function NotebookSidebar({
  notebooks,
  activeNotebookId,
  isCollapsed,
  onCollapse,
  onSelect,
  onNewNotebook,
  onContextMenu,
}: NotebookSidebarProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [contextMenu, setContextMenu] = useState<{ id: string; x: number; y: number } | null>(null)

  const handleContextMenu = (e: React.MouseEvent, notebookId: string) => {
    e.preventDefault()
    setContextMenu({
      id: notebookId,
      x: e.clientX,
      y: e.clientY,
    })
  }

  const handleMenuAction = (notebookId: string, action: string) => {
    onContextMenu?.(notebookId, action)
    setOpenMenuId(null)
  }

  const getNotebookInitial = (name: string) => name.charAt(0).toUpperCase()

  return (
    <TooltipProvider>
      <div
        className="flex flex-col h-full bg-muted/5 border-r border-border/50"
        data-testid="notebook-sidebar"
      >
        {/* Header */}
        <div className="flex items-center justify-between h-14 px-4 py-2 border-b border-border/50">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-primary/20" />
              <span className="text-sm font-semibold">Workspaces</span>
            </div>
          )}

          <div className="flex items-center gap-1 ml-auto">
            {!isCollapsed && (
              <button
                className="p-1.5 hover:bg-muted/50 rounded transition-colors"
                title="Create new notebook"
                data-testid="create-notebook-button"
                onClick={onNewNotebook}
              >
                <Plus className="w-4 h-4" />
              </button>
            )}

            <button
              className="p-1.5 hover:bg-muted/50 rounded transition-colors"
              onClick={() => onCollapse(!isCollapsed)}
              data-testid="collapse-toggle"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Notebook List */}
        <div className="flex-1 overflow-y-auto">
          {!isCollapsed ? (
            <div className="space-y-1 p-2">
              {notebooks.map((notebook) => (
                <div
                  key={notebook.id}
                  className="group relative flex items-center"
                  onContextMenu={(e) => handleContextMenu(e, notebook.id)}
                >
                  <button
                    onClick={() => onSelect(notebook.id)}
                    className={`flex-1 h-8 px-3 py-1.5 text-sm text-left rounded transition-colors ${
                      activeNotebookId === notebook.id
                        ? 'bg-primary/10 border-l-2 border-primary text-primary font-medium'
                        : 'hover:bg-muted/30 text-foreground'
                    }`}
                    data-testid={`notebook-item-${notebook.id}`}
                    aria-current={activeNotebookId === notebook.id ? 'page' : undefined}
                  >
                    <span className="truncate">{notebook.name}</span>
                  </button>

                  {/* Context Menu Dropdown */}
                  <DropdownMenu
                    open={openMenuId === notebook.id}
                    onOpenChange={(open) => setOpenMenuId(open ? notebook.id : null)}
                  >
                    <DropdownMenuTrigger asChild>
                      <button
                        className="p-1 hover:bg-muted/50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`context-menu-button-${notebook.id}`}
                        title="Notebook options"
                        onClick={(e) => {
                          e.stopPropagation()
                          setOpenMenuId(openMenuId === notebook.id ? null : notebook.id)
                        }}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem
                        onClick={() => handleMenuAction(notebook.id, 'rename')}
                      >
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleMenuAction(notebook.id, 'duplicate')}
                      >
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleMenuAction(notebook.id, 'archive')}
                      >
                        Archive
                      </DropdownMenuItem>

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        onClick={() => handleMenuAction(notebook.id, 'delete')}
                        className="text-destructive focus:text-destructive focus:bg-destructive/10"
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Context Menu (Right-click) - Hidden, shown on right-click */}
                  {contextMenu?.id === notebook.id && (
                    <ContextMenuPopover
                      notebookId={notebook.id}
                      x={contextMenu.x}
                      y={contextMenu.y}
                      onAction={handleMenuAction}
                      onClose={() => setContextMenu(null)}
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 p-2">
              {notebooks.map((notebook) => (
                <Tooltip key={notebook.id}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => onSelect(notebook.id)}
                      className={`w-8 h-8 rounded flex items-center justify-center text-xs font-semibold transition-colors ${
                        activeNotebookId === notebook.id
                          ? 'bg-primary/10 border-2 border-primary text-primary'
                          : 'hover:bg-muted/30 text-foreground'
                      }`}
                      data-testid={`notebook-item-${notebook.id}`}
                      aria-current={activeNotebookId === notebook.id ? 'page' : undefined}
                      onContextMenu={(e) => handleContextMenu(e, notebook.id)}
                    >
                      {getNotebookInitial(notebook.name)}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="ml-2">
                    {notebook.name}
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`px-4 py-3 border-t border-border/50 text-xs text-muted-foreground ${
            isCollapsed ? 'hidden' : ''
          }`}
          data-testid="sidebar-footer"
        >
          {notebooks.length} {notebooks.length === 1 ? 'workspace' : 'workspaces'}
        </div>

        {/* Right-click context menu (absolute positioned) */}
        {contextMenu && (
          <ContextMenuPopover
            notebookId={contextMenu.id}
            x={contextMenu.x}
            y={contextMenu.y}
            onAction={handleMenuAction}
            onClose={() => setContextMenu(null)}
          />
        )}
      </div>
    </TooltipProvider>
  )
}

/**
 * Context menu popover for right-click menu
 */
function ContextMenuPopover({
  notebookId,
  x,
  y,
  onAction,
  onClose,
}: {
  notebookId: string
  x: number
  y: number
  onAction: (id: string, action: string) => void
  onClose: () => void
}) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  return (
    <div
      ref={menuRef}
      className="fixed bg-popover border border-border rounded-md shadow-md py-1 z-50"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
    >
      <button
        className="block w-full text-left px-4 py-2 text-sm hover:bg-muted/50 transition-colors"
        onClick={() => {
          onAction(notebookId, 'rename')
          onClose()
        }}
      >
        Rename
      </button>
      <button
        className="block w-full text-left px-4 py-2 text-sm hover:bg-muted/50 transition-colors"
        onClick={() => {
          onAction(notebookId, 'duplicate')
          onClose()
        }}
      >
        Duplicate
      </button>
      <button
        className="block w-full text-left px-4 py-2 text-sm hover:bg-muted/50 transition-colors"
        onClick={() => {
          onAction(notebookId, 'archive')
          onClose()
        }}
      >
        Archive
      </button>
      <div className="border-t border-border my-1" />
      <button
        className="block w-full text-left px-4 py-2 text-sm hover:bg-muted/50 transition-colors text-destructive hover:bg-destructive/10"
        onClick={() => {
          onAction(notebookId, 'delete')
          onClose()
        }}
      >
        Delete
      </button>
    </div>
  )
}
