"use client"

import React from "react"
import { 
  Plus, 
  Share2, 
  Loader2 
} from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Card } from "@/components/atomic/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/atomic/dialog"
import { FindingCard } from "@/types/research"

interface FindingDetailDialogProps {
  finding: FindingCard | null
  isOpen: boolean
  onClose: () => void
  onCollect: (finding: FindingCard, notebookId?: string) => void
  isFetchingDetails: boolean
  fullContent: string | null
}

export function FindingDetailDialog({
  finding,
  isOpen,
  onClose,
  onCollect,
  isFetchingDetails,
  fullContent,
}: FindingDetailDialogProps) {
  if (!finding) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background border-border rounded-[3rem] p-0 shadow-premium">
        <div className="flex flex-col">
          <DialogHeader className="sr-only">
            <DialogTitle>{finding.title}</DialogTitle>
          </DialogHeader>
          
          <div className="p-10 pb-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            
            <div className="flex items-center gap-4 mb-4">
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-[9px] font-black tracking-widest uppercase">
                {finding.type}
              </Badge>
              <span className="text-[10px] font-black text-muted-foreground/60 uppercase">{finding.source} • {finding.year}</span>
            </div>
            
            <h2 className="text-2xl font-bold text-foreground tracking-tight leading-tight mb-6">
              {finding.title}
            </h2>
            
            <div className="flex items-center gap-2 mb-8">
              <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${finding.relevance * 100}%` }} />
              </div>
              <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                Match Protocol Confidence: {Math.round(finding.relevance * 100)}%
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-10">
              {finding.entities.map((entity, entityIdx) => (
                <span key={`${entity}-${entityIdx}`} className="text-[9px] font-black uppercase px-3 py-1 rounded-full bg-muted border border-border text-muted-foreground/70">
                  {entity}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <Button 
                onClick={() => onCollect(finding)}
                className="bg-primary hover:bg-primary/90 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] px-8 h-12 shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4 mr-2" /> Add to Notebook
              </Button>
              <Button variant="outline" className="rounded-2xl border-border text-muted-foreground hover:text-foreground font-black uppercase tracking-widest text-[10px] px-8 h-12 transition-all">
                <Share2 className="w-4 h-4 mr-2" /> Export Brief
              </Button>
            </div>
          </div>

          <div className="px-10 py-10 bg-muted/20 border-t border-border/50">
            <div className="space-y-10">
              <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                  <div className="w-1 h-3 bg-primary rounded-full" />
                  Evidence Abstract / Full Article
                </h3>
                
                {isFetchingDetails ? (
                  <div className="py-20 flex flex-col items-center justify-center gap-4 text-muted-foreground/40">
                    <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Retrieving Official Source Content...</p>
                  </div>
                ) : (
                  <p className="text-sm text-foreground/80 leading-relaxed font-medium whitespace-pre-wrap">
                    {fullContent || finding.findings}
                  </p>
                )}
              </section>

              <section className="space-y-4 pt-4 border-t border-border/30">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                  <div className="w-1 h-3 bg-success rounded-full" />
                  Evidence Anchors (Verified Meta-Data)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {finding.analytics?.weights && (
                    <Card className="bg-card/50 border border-border/50 rounded-3xl p-6 shadow-sm">
                      <p className="text-[10px] font-black uppercase text-primary mb-3">Relevance Breakdown</p>
                      <div className="space-y-3">
                        {Object.entries(finding.analytics.weights).map(([key, value], weightIdx) => (
                          <div key={`${key}-${weightIdx}`} className="space-y-1">
                            <div className="flex justify-between text-[8px] font-black uppercase text-muted-foreground/50">
                              <span>{key.replace('_', ' ')}</span>
                              <span>{Math.round((value as number) * 100)}%</span>
                            </div>
                            <div className="h-1 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary/40" style={{ width: `${(value as number) * 100}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                  <Card className="bg-card/50 border border-border/50 rounded-3xl p-6 shadow-sm">
                    <p className="text-[10px] font-black uppercase text-muted-foreground/40 mb-3">Source Metrics</p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-muted-foreground/60">Citations</span>
                        <span className="text-xs font-bold text-foreground">{finding.analytics?.citations || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-muted-foreground/60">Impact Factor</span>
                        <span className="text-xs font-bold text-foreground">{finding.analytics?.impactFactor?.toFixed(1) || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-muted-foreground/60">Confidence</span>
                        <span className="text-xs font-bold text-emerald-600">{(finding.analytics?.confidence || 0.88 * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </section>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
