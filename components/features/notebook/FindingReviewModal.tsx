"use client"

import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Badge } from "@/components/atomic/badge"
import { ExternalLink, Database, FileText, Sparkles, Loader2, BookOpen } from 'lucide-react'
import { getNotebookSourceContent } from '@/lib/actions/notebook-discovery'
import ReactMarkdown from 'react-markdown'

interface FindingReviewModalProps {
  finding: any | null
  isOpen: boolean
  onClose: () => void
  onImport?: (finding: any) => void
  isImporting?: boolean
}

export function FindingReviewModal({ 
  finding, 
  isOpen, 
  onClose, 
  onImport,
  isImporting
}: FindingReviewModalProps) {
  const [fullContent, setFullContent] = useState<string | null>(null)
  const [isFullArticle, setIsFullArticle] = useState(false)
  const [isLoadingContent, setIsLoadingContent] = useState(false)
  const [hasScouted, setHasScouted] = useState(false)

  useEffect(() => {
    if (isOpen && finding && !hasScouted) {
      fetchFullContent()
    }
  }, [isOpen, finding, hasScouted])

  useEffect(() => {
    if (!isOpen) {
      setFullContent(null)
      setIsFullArticle(false)
      setHasScouted(false)
    }
  }, [isOpen])

   const fetchFullContent = async () => {
     if (!finding) return
     setIsLoadingContent(true)
     setHasScouted(true)
     try {
         const type = finding.type === 'publication' ? 'pubmed' : 'trial'
         const res = await getNotebookSourceContent(finding.id, type)
         if (res.success) {
             setFullContent(res.content)
             setIsFullArticle((res as any).isFullText || false)
         }
     } catch (err) {
         console.error("Failed to fetch full article", err)
     } finally {
         setIsLoadingContent(false)
     }
   }

  if (!finding) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden border-border bg-background shadow-premium">
        <div className="p-8 border-b bg-muted/20 relative">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="text-[10px] border-primary/30 text-primary bg-primary/5 uppercase font-black tracking-widest">
                {finding.source}
              </Badge>
              <Badge variant="outline" className="text-[10px] border-border text-muted-foreground uppercase font-black tracking-widest">
                {finding.year}
              </Badge>
              <div className="ml-auto text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                 <Sparkles size={10} /> {(finding.relevance * 100).toFixed(0)}% Evidence Fit
              </div>
            </div>
            
            <DialogTitle className="text-3xl font-black leading-tight tracking-tight text-foreground mb-4">
              {finding.title}
            </DialogTitle>
            
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-muted-foreground border-t pt-4 border-border/50">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black text-primary/60">Authors</span>
                <span className="italic">{finding.authors || 'Unknown Contributors'}</span>
              </div>
              {finding.url && (
                <div className="flex items-center gap-2 ml-auto">
                    <Button 
                        variant="link" 
                        size="sm"
                        className="text-[11px] font-black uppercase text-primary p-0 h-auto"
                        onClick={() => window.open(finding.url, '_blank')}
                    >
                        View Full Source <ExternalLink size={12} className="ml-1" />
                    </Button>
                </div>
              )}
            </div>
          </DialogHeader>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-8 space-y-12 pb-20">
            {/* Abstract Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-foreground">
                  {isFullArticle ? 'Abstract & Introduction' : 'Executive Abstract'}
                </h4>
              </div>
              <div className="text-lg leading-relaxed text-foreground/90 font-serif italic first-letter:text-5xl first-letter:font-black first-letter:mr-2 first-letter:float-left first-letter:text-primary pl-4">
                {finding.findings}
              </div>
            </section>

            {/* Comprehensive Content Section: Only show if loading or if we have an actual full article */}
            {(isLoadingContent || isFullArticle) && (
              <section className="space-y-6 pt-8 border-t border-border/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
                    <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-foreground">
                      {isFullArticle ? 'Full Article' : 'Detailed Abstract'}
                    </h4>
                  </div>
                  {isLoadingContent && <Loader2 size={16} className="animate-spin text-primary" />}
                </div>

                <div className="bg-muted/5 rounded-2xl p-8 min-h-[300px] border border-border/40">
                  {isLoadingContent ? (
                    <div className="h-[200px] flex flex-col items-center justify-center space-y-4 animate-pulse">
                      <Loader2 className="w-8 h-8 text-primary/30 animate-spin" />
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Scouting Remote Evidence Mesh...</p>
                    </div>
                  ) : fullContent ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none text-foreground/80 leading-relaxed">
                       <ReactMarkdown>{fullContent}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="h-[200px] flex flex-col items-center justify-center text-center space-y-4">
                        <p className="text-sm text-muted-foreground italic">Fetching complete protocol data from NCBI/NIH...</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Semantic Tags */}
            {finding.entities?.length > 0 && (
              <section className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Shadow Intelligence Cross-Links</h4>
                <div className="flex flex-wrap gap-2">
                  {finding.entities.map((e: string) => (
                    <Badge key={e} variant="secondary" className="bg-primary/5 hover:bg-primary/10 border-primary/10 text-primary text-[10px] py-1 px-3 transition-colors cursor-default">
                      {e}
                    </Badge>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ScrollArea>

        <div className="p-6 border-t bg-muted/20 flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="text-xs font-black uppercase tracking-widest h-11 text-muted-foreground hover:bg-destructive/5 hover:text-destructive"
          >
            Discard
          </Button>

          <Button 
            onClick={() => onImport?.(finding)}
            disabled={isImporting}
            className="text-xs font-black uppercase tracking-widest px-10 h-11 bg-primary text-primary-foreground shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            {isImporting ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Building Notebook Entry...</>
            ) : (
              <>
                <Database className="w-4 h-4 mr-2" />
                Add to Folder
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
