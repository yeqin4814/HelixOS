"use client"

import { motion, AnimatePresence } from "framer-motion"
import { 
  Sparkles, 
  BrainCircuit, 
  ArrowRight,
  Globe,
  Loader2,
  Search,
  Send,
  PanelRightClose,
  PanelRightOpen,
  History,
  Settings2,
  Radar,
  Library,
  FolderOpen,
  Plus
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import { ResearchCollection } from "@/types/research"

export interface Message {
  role: 'agent' | 'user'
  content: string
  timestamp: Date
  status?: 'thinking' | 'done' | 'error'
}

interface SidebarScoutProps {
  messages: Message[]
  isThinking: boolean
  onSendMessage: (msg: string) => void
  onToggleSidebar: () => void
  isOpen: boolean
  collections: ResearchCollection[]
  activeCollectionId: string | null
  onSelectCollection: (id: string) => void
  onNewCollection: () => void
}

export function SidebarScout({ 
  messages, 
  isThinking, 
  onSendMessage, 
  onToggleSidebar,
  isOpen,
  collections = [],
  activeCollectionId,
  onSelectCollection,
  onNewCollection
}: SidebarScoutProps) {
  return (
    <motion.div 
      initial={false}
      animate={{ width: isOpen ? 320 : 80 }}
      className={cn(
        "flex flex-col h-full bg-card/40 backdrop-blur-xl border-r border-border/50 transition-all duration-300 relative z-20 overflow-hidden",
        !isOpen && "items-center"
      )}
    >
      {/* Header */}
      <div className={cn("p-6 flex items-center justify-between", !isOpen && "flex-col gap-6 p-4")}>
        {isOpen ? (
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <Radar className="w-5 h-5 text-white animate-pulse-slow" />
             </div>
             <div>
                <h4 className="text-xs font-black uppercase tracking-tighter text-foreground">Research Notebook</h4>
                <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">Think bigger. Search faster.</p>
             </div>
          </div>
        ) : (
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
            <Radar className="w-5 h-5 text-primary" />
          </div>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleSidebar}
          className="h-8 w-8 rounded-lg hover:bg-muted/50 text-muted-foreground transition-all"
        >
          {isOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-8 pb-10">
          {/* Active Collections Section */}
          <div className="space-y-4">
            {isOpen && (
              <div className="flex items-center justify-between px-2">
                <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">My Collections</h5>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-md hover:text-primary transition-all"
                  onClick={onNewCollection}
                >
                  <Plus className="w-3 h-3 text-muted-foreground/40" />
                </Button>
              </div>
            )}
            
            <div className="space-y-1.5">
              {collections.map(collection => (
                <button
                  key={collection.id}
                  onClick={() => onSelectCollection(collection.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-2.5 rounded-xl transition-all border border-transparent group",
                    activeCollectionId === collection.id 
                      ? "bg-primary/5 border-primary/20 text-primary" 
                      : "hover:bg-muted/30 text-muted-foreground/60 hover:text-foreground"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                    activeCollectionId === collection.id ? "bg-primary text-white shadow-sm" : "bg-muted/50 group-hover:bg-muted"
                  )}>
                    <Library className="w-4 h-4" />
                  </div>
                  {isOpen && (
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-xs font-bold truncate leading-tight">{collection.name}</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mt-0.5">
                        {(collection.findings || []).length} Assets
                      </p>
                    </div>
                  )}
                </button>
              ))}
              
              {collections.length === 0 && isOpen && (
                <div className="p-8 text-center border border-dashed border-border/40 rounded-[2rem] bg-muted/5 mt-4">
                  <FolderOpen className="w-6 h-6 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">No collections active</p>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-border/20 mx-2" />

          {/* Mission Chat Section */}
          <div className="space-y-4">
            {isOpen && (
              <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 px-2">Agent Feed</h5>
            )}
            
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex gap-3",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}>
                  <div className={cn(
                    "w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm",
                    msg.role === 'agent' ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  )}>
                    {msg.role === 'agent' ? <BrainCircuit className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
                  </div>
                  {isOpen && (
                    <div className={cn(
                      "flex-1 p-3 rounded-[1.25rem] text-[11px] leading-relaxed font-medium transition-all group",
                      msg.role === 'agent' 
                        ? "bg-card border border-border/50 text-foreground" 
                        : "bg-muted/40 text-muted-foreground/80"
                    )}>
                      {msg.content}
                    </div>
                  )}
                </div>
              ))}

              {isThinking && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  {isOpen && (
                    <div className="flex-1 bg-card/30 border border-border/20 p-3 rounded-[1.25rem]">
                      <div className="flex gap-1.5 h-4 items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </motion.div>
  )
}
