"use client"

import { useState } from "react"
import { WikiSection } from "@/types/research"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, 
  Trash2, 
  Edit3, 
  User, 
  Clock, 
  Sparkles,
  Link2
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import ReactMarkdown from 'react-markdown'
import { formatDistanceToNow } from "date-fns"
import { Mermaid } from "@/components/atomic/mermaid"

interface WikiSectionCardProps {
  section: WikiSection
  onEdit?: (section: WikiSection) => void
  onDelete?: (sectionId: string) => void
}

export function WikiSectionCard({ section, onEdit, onDelete }: WikiSectionCardProps) {
  const [showReasoning, setShowReasoning] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative bg-card/40 backdrop-blur-sm border border-border/40 rounded-3xl p-10 hover:border-primary/30 transition-all duration-500 shadow-premium hover:shadow-premium-xl"
    >
      {/* Header with metadata */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
             {section.agentId ? <Sparkles className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-2xl font-black tracking-tighter text-foreground font-fira">
                {section.title}
              </h3>
              {section.agentId && (
                <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest px-2 py-0 h-4 font-fira">
                  {section.agentId.replace('_', ' ')}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-5 mt-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 font-fira">
               <span className="flex items-center gap-2">
                 <Clock className="w-3.5 h-3.5" />
                 {formatDistanceToNow(new Date(section.updatedAt))} ago
               </span>
               <span className="flex items-center gap-2">
                 <Link2 className="w-3.5 h-3.5" />
                 {section.sourceIds?.length || 0} Discovery Nodes
               </span>
               {section.sectionType && (
                 <Badge variant="outline" className="h-4 px-2 py-0 border-border/40 text-[9px]">
                   {section.sectionType}
                 </Badge>
               )}
               {section.confidenceScore !== undefined && (
                 <div className="flex items-center gap-2">
                    <div className="w-16 h-1 rounded-full bg-muted/20 overflow-hidden">
                       <div 
                         className={`h-full transition-all ${
                           section.confidenceScore > 80 ? 'bg-emerald-500' : 
                           section.confidenceScore > 50 ? 'bg-amber-500' : 'bg-rose-500'
                         }`}
                         style={{ width: `${section.confidenceScore}%` }}
                       />
                    </div>
                    <span className={
                      section.confidenceScore > 80 ? 'text-emerald-500/60' : 
                      section.confidenceScore > 50 ? 'text-amber-500/60' : 'text-rose-500/60'
                    }>
                      {section.confidenceScore}% CONFIDENCE
                    </span>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onEdit?.(section)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5"
          >
            <Edit3 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onDelete?.(section.id)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          {section.reasoning && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowReasoning(!showReasoning)}
              className={`h-8 w-8 rounded-lg transition-all ${showReasoning ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-primary hover:bg-primary/5'}`}
            >
              <Sparkles className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Reasoning Overlay */}
      <AnimatePresence>
        {showReasoning && section.reasoning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 p-6 rounded-2xl bg-primary/5 border border-primary/10 overflow-hidden"
          >
            <div className="flex items-center gap-2 mb-3">
               <Sparkles className="w-3.5 h-3.5 text-primary" />
               <span className="text-[10px] font-black uppercase tracking-widest text-primary font-fira">Agent Synthesis Reasoning</span>
            </div>
            <p className="text-[11px] text-primary/80 font-medium leading-relaxed italic">
               "{section.reasoning}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-fira prose-headings:font-black prose-headings:tracking-tighter prose-headings:text-foreground/90 prose-p:leading-relaxed prose-p:text-foreground/80 prose-p:font-medium prose-strong:text-foreground/95 prose-li:text-foreground/80 prose-code:text-primary prose-code:bg-primary/5 prose-code:px-2 prose-code:py-0.5 prose-code:rounded-lg prose-pre:bg-muted/20 prose-pre:border prose-pre:border-border/20 prose-pre:rounded-2xl">
        <ReactMarkdown
          components={{
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-mermaid/.exec(className || '')
              const chartContent = String(children).replace(/\n$/, '')
              
              if (!inline && match) {
                return (
                  <Mermaid chart={chartContent} />
                )
              }
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              )
            }
          }}
        >
          {section.content}
        </ReactMarkdown>
      </div>
      
      {section.uncertaintyNotes && (
        <div className="mt-6 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-3.5 h-3.5 text-amber-500/60" />
            <span className="text-[9px] font-black uppercase tracking-widest text-amber-500/60 font-fira">Uncertainty & Gaps</span>
          </div>
          <p className="text-xs text-amber-900/60 dark:text-amber-200/40 italic font-medium">
            {section.uncertaintyNotes}
          </p>
        </div>
      )}

      {/* Source Chips footer */}
      {section.sourceIds && section.sourceIds.length > 0 && (
        <div className="mt-10 pt-8 border-t border-border/40 flex flex-wrap gap-2.5">
          {section.sourceIds.map(sid => (
            <div key={sid} className="px-4 py-1.5 rounded-xl bg-muted/20 border border-border/20 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 hover:border-primary/30 hover:text-primary hover:bg-primary/5 cursor-pointer transition-all duration-300">
              EXPLORE_NODE_{sid.substring(0, 4)}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
