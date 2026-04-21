'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Bot, ChevronRight, Send, Trash2, Download } from 'lucide-react'
import { Button } from '@/components/atomic/button'
import { Textarea } from '@/components/atomic/textarea'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/atomic/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/atomic/dialog'

export interface Message {
  id?: string
  role: 'user' | 'assistant'
  content: string
}

type AgentMode = 'Research Assistant' | 'Study Designer' | 'Hypothesis Generator'

interface AgentPanelProps {
  notebookId: string | null
  isCollapsed: boolean
  onCollapse: (collapsed: boolean) => void
  mode?: AgentMode
  onModeChange?: (mode: string) => void
  messages?: Message[]
  onSendMessage?: (content: string) => void
}

const QUICK_ACTIONS: Record<AgentMode, string[]> = {
  'Research Assistant': ['Analyze Findings', 'Identify Gaps', 'Suggest Papers'],
  'Study Designer': ['Suggest Study Design', 'Define Endpoints', 'Plan Timeline'],
  'Hypothesis Generator': ['Generate Hypothesis', 'Test Prediction', 'Explore Alternatives'],
}

// Loading dots animation component
function LoadingDots() {
  return (
    <div className="flex items-center gap-1">
      <div
        className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
        style={{ animationDelay: '0ms' }}
      />
      <div
        className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
        style={{ animationDelay: '150ms' }}
      />
      <div
        className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
        style={{ animationDelay: '300ms' }}
      />
    </div>
  )
}

export default function AgentPanel({
  notebookId,
  isCollapsed,
  onCollapse,
  mode = 'Research Assistant',
  onModeChange,
  messages = [],
  onSendMessage,
}: AgentPanelProps) {
  const [input, setInput] = useState('')
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      setTimeout(() => {
        if (messagesEndRef.current?.scrollIntoView) {
          messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
        }
      }, 0)
    }
  }, [messages])

  const handleSendMessage = () => {
    if (input.trim() && onSendMessage) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleQuickAction = (action: string) => {
    setInput(action)
  }

  const handleClearMessages = () => {
    // Clear is handled by parent if needed
    setShowClearDialog(false)
  }

  const handleExport = (format: string) => {
    // Export is handled by parent or can be simulated
    console.log(`Exporting as ${format}`)
  }

  // Collapsed view
  if (isCollapsed) {
    return (
      <div
        className="flex flex-col h-full overflow-hidden bg-muted/5 border-l border-border/50 p-2 justify-center items-center"
        data-testid="agent-panel"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onCollapse(false)}
          className="rotate-180"
          aria-label="Expand agent panel"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    )
  }

  // Expanded view
  return (
    <div
      className="flex flex-col h-full overflow-hidden bg-muted/5"
      data-testid="agent-panel"
    >
      {/* Header */}
      <div
        className="h-14 border-b border-border/30 px-4 py-3 flex items-center justify-between"
        data-testid="agent-panel-header"
      >
        <div className="flex items-center gap-2">
          <Bot className="size-5" data-testid="agent-icon" />
          <span className="text-sm font-semibold">{mode}</span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => onCollapse(true)}
          data-testid="collapse-toggle"
          aria-label="Collapse agent panel"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {/* Notebook context subtitle */}
      {notebookId && (
        <div className="border-b border-border/30 px-4 pt-2 pb-2">
          <p className="text-xs text-muted-foreground">Notebook context active</p>
        </div>
      )}

      {/* Messages container */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        data-testid="messages-container"
        ref={messagesContainerRef}
      >
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full" data-testid="messages-empty-state">
            <p className="text-xs text-muted-foreground">No messages yet. Send a message to get started!</p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div
                key={message.id || index}
                data-testid={`message-wrapper-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  data-testid={`message-${index}`}
                  className={`max-w-xs rounded-2xl px-4 py-2 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border border-border/30'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border/30 rounded-2xl px-4 py-2">
                  <LoadingDots />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}

        {/* Quick actions shown when no messages */}
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {QUICK_ACTIONS[mode].map((action) => (
              <Button
                key={action}
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => handleQuickAction(action)}
              >
                {action}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="sticky bottom-0 p-3 border-t border-border/30 bg-muted/5" data-testid="input-area">
        <div className="flex gap-2">
          <Textarea
            placeholder="Ask me to analyze findings, suggest study designs..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) {
                handleSendMessage()
              }
            }}
            rows={3}
            className="text-sm"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="mt-auto"
          >
            <Send className="size-4" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </div>

      {/* Footer actions */}
      {messages.length > 0 && (
        <div
          className="border-t border-border/30 px-4 py-2 flex gap-2"
          data-testid="footer-actions"
        >
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => setShowClearDialog(true)}
            disabled={messages.length === 0}
          >
            <Trash2 className="size-3 mr-1.5" />
            Clear
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                disabled={messages.length === 0}
              >
                <Download className="size-3 mr-1.5" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => handleExport('markdown')}>
                Markdown
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Clear confirmation dialog */}
      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent data-testid="clear-confirmation-dialog">
          <DialogHeader>
            <DialogTitle>Clear Chat History</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All messages will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowClearDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleClearMessages} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Clear
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
