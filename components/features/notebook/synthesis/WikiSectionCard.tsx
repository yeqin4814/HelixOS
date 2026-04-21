"use client"

import { WikiSection } from "@/types/research"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { 
  FileText, 
  Trash2, 
  Edit3, 
  User, 
  Clock, 
  Link2,
  AlertTriangle,
  Book,
  Beaker,
  ShieldCheck,
  Layout,
  Sparkles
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
  onLinkClick?: (title: string) => void
}

export function WikiSectionCard({ section, onEdit, onDelete, onLinkClick }: WikiSectionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="group relative py-12 border-l-2 border-transparent hover:border-primary/30 pl-8 transition-all duration-500"
    >
      {/* Absolute indicator for active state or hover */}
      <div className="absolute left-0 top-12 bottom-12 w-0.5 bg-primary/0 group-hover:bg-primary/40 transition-all rounded-full" />

      {/* Header with metadata */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-4">
             <h3 className="text-3xl font-black tracking-tighter text-foreground font-fira uppercase italic group-hover:text-primary transition-colors">
                {section.title}
             </h3>
             {section.agentId && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-primary text-[9px] font-black uppercase tracking-widest font-fira">
                  <Sparkles className="w-3 h-3" />
                  {section.agentId.replace('_', ' ')}
                </div>
             )}
          </div>
          <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/30 font-fira pb-2 border-b border-border/5">
             <span className="flex items-center gap-2">
               <Clock className="w-3.5 h-3.5 opacity-30" />
               Modified {formatDistanceToNow(section.updatedAt)} ago
             </span>
             <span className="flex items-center gap-2">
               <Link2 className="w-3.5 h-3.5 opacity-30" />
               {section.sourceIds?.length || 0} Evidence Nodes
             </span>
             {section.confidenceScore !== undefined && (
                <span className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${
                     section.confidenceScore > 80 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500'
                   }`} />
                   {section.confidenceScore}% Integrity
                </span>
             )}
          </div>
        </div>

        {/* Actions - minimalist */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onEdit?.(section)}
            className="h-10 w-10 rounded-full hover:bg-primary/5 text-muted-foreground/40 hover:text-primary transition-all"
          >
            <Edit3 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onDelete?.(section.id)}
            className="h-10 w-10 rounded-full hover:bg-destructive/5 text-muted-foreground/40 hover:text-destructive transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content - premium typography */}
      <div className="prose prose-lg dark:prose-invert max-w-none 
        prose-p:leading-[1.8] prose-p:text-foreground/70 prose-p:font-medium
        prose-headings:font-fira prose-headings:font-black prose-headings:tracking-tighter prose-headings:uppercase
        prose-strong:text-foreground prose-strong:font-black
        prose-code:text-primary prose-code:bg-primary/5 prose-code:px-2 prose-code:py-0.5 prose-code:rounded-lg prose-code:before:content-none prose-code:after:content-none
        prose-pre:bg-[#080808] prose-pre:border prose-pre:border-white/5 prose-pre:rounded-[2rem] prose-pre:p-8
        prose-li:text-foreground/70 prose-li:font-medium">
        <ReactMarkdown
          components={{
            a({ node, children, href, ...props }: any) {
              if (href?.startsWith('wiki://')) {
                const title = decodeURIComponent(href.replace('wiki://', ''))
                return (
                  <button 
                    onClick={() => onLinkClick?.(title)}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-white transition-all font-black uppercase text-[10px] tracking-widest font-fira no-underline my-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {children}
                  </button>
                )
              }
              return <a href={href} {...props} className="text-primary hover:underline decoration-2 underline-offset-4">{children}</a>
            },
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-mermaid/.exec(className || '')
              const chartContent = String(children).replace(/\n$/, '')
              
              if (!inline && match) {
                return (
                  <div className="my-12 p-8 bg-card/30 border border-border/20 rounded-[2.5rem] shadow-premium overflow-hidden">
                    <Mermaid chart={chartContent} />
                  </div>
                )
              }
              return (
                <code className={cn(className, "font-fira")} {...props}>
                  {children}
                </code>
              )
            }
          }}
        >
          {section.content.replace(/\[\[(.*?)\]\]/g, (match, title) => `[${title}](wiki://${encodeURIComponent(title)})`)}
        </ReactMarkdown>
      </div>

      {section.uncertaintyNotes && (
        <div className="mt-12 p-6 rounded-[2rem] bg-amber-500/[0.03] border border-amber-500/10 flex gap-4 items-start relative overflow-hidden group/caveat">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover/caveat:opacity-100 transition-opacity" />
          <AlertTriangle className="w-5 h-5 text-amber-500/40 mt-1 shrink-0 relative z-10" />
          <div className="text-xs leading-relaxed text-amber-500/60 font-medium italic relative z-10 pr-12">
            <span className="font-black uppercase tracking-widest text-[9px] mr-2 opacity-50">Librarian Caveat:</span> 
            {section.uncertaintyNotes}
          </div>
        </div>
      )}

      {/* Source Chips footer - more like tags */}
      {section.sourceIds && section.sourceIds.length > 0 && (
        <div className="mt-12 pt-8 border-t border-border/5 flex flex-wrap gap-3">
          {section.sourceIds.map(sid => (
            <div key={sid} className="px-4 py-1.5 rounded-xl bg-card border border-border/40 text-[9px] font-black uppercase tracking-widest text-muted-foreground/30 hover:border-primary/40 hover:text-primary hover:bg-primary/5 cursor-pointer transition-all duration-500">
              #NODE_{sid.substring(0, 6)}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
