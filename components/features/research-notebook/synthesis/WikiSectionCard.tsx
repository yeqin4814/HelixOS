"use client"

import { WikiSection } from "@/types/research"
import { motion } from "framer-motion"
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-card border border-border/50 rounded-2xl p-8 hover:border-primary/20 transition-all shadow-sm hover:shadow-md"
    >
      {/* Header with metadata */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
             {section.agentId ? <Sparkles className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-black tracking-tight text-foreground font-fira">
                {section.title}
              </h3>
              {section.agentId && (
                <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest px-2 py-0 h-4 font-fira">
                  {section.agentId.replace('_', ' ')}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 mt-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 font-fira">
               <span className="flex items-center gap-1.5">
                 <Clock className="w-3 h-3" />
                 {formatDistanceToNow(section.updatedAt)} ago
               </span>
               <span className="flex items-center gap-1.5">
                 <Link2 className="w-3 h-3" />
                 {section.sourceIds?.length || 0} Grounded Sources
               </span>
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
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-fira prose-headings:font-black prose-headings:tracking-tight prose-p:leading-relaxed prose-p:text-muted-foreground/80 prose-strong:text-foreground prose-li:text-muted-foreground/80 prose-code:text-primary prose-code:bg-primary/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-muted/30 prose-pre:border prose-pre:border-border/40 prose-pre:rounded-2xl">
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

      {/* Source Chips footer */}
      {section.sourceIds && section.sourceIds.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border/40 flex flex-wrap gap-2">
          {section.sourceIds.map(sid => (
            <div key={sid} className="px-3 py-1 rounded-lg bg-muted/30 border border-border/40 text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60 hover:border-primary/20 hover:text-primary cursor-pointer transition-all">
              NODE_{sid.substring(0, 4)}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
