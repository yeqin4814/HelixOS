"use client"

import React from "react"
import {
  BrainCircuit,
  Share2,
  Zap,
  Database,
  FileText,
  Upload,
  Link,
  Target,
  Beaker,
  Loader2,
  ArrowRight,
} from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Input } from "@/components/atomic/input"
import { EntityGraph } from "./EntityGraph"
import { SynthesisCommands } from "./SynthesisCommands"

interface SynthesisLabProps {
  activeNotebook: {
    id: string;
    name: string;
    findings: {
      id: string;
      title: string;
      type: string;
      entities?: string[];
      source?: string;
    }[]
  } | null
  isThinking: boolean
  onSynthesize: (dimension: string) => void
  onIngestSource: (type: 'pdf' | 'url') => void
}

export function SynthesisLab({ activeNotebook, isThinking, onSynthesize, onIngestSource }: SynthesisLabProps) {
  const findings = activeNotebook?.findings ?? []

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Knowledge Graph Weighting View */}
      <Card className="bg-card/40 border-border/50 backdrop-blur-xl overflow-hidden rounded-[2.5rem] group shadow-premium relative">
        <CardHeader className="p-6 pb-2">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <Share2 className="w-3.5 h-3.5" /> Notebook Evidence Graph
              </CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground/80">
                Real-time Entity Co-occurrence Analytics
              </CardDescription>
            </div>
            <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 px-2 py-0.5 text-[9px] font-black">
              ORC_GRAPH_V5
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-4">
          <div className="relative aspect-square w-full rounded-[2rem] bg-muted/20 border border-border overflow-hidden group/graph">
            <EntityGraph
              findings={findings}
              notebookName={activeNotebook?.name ?? ""}
            />
            <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5 pointer-events-none">
              <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md px-3 py-1 rounded-lg border border-border shadow-premium">
                <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                <span className="text-[8px] font-black uppercase text-success tracking-widest">Neural Link Active</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between p-4 bg-primary/5 border border-primary/10 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[10px] font-black uppercase text-foreground">Conceptual Centrality</p>
                <p className="text-[8px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                  Entity co-occurrence analysis active
                </p>
              </div>
            </div>
            <Button variant="ghost" className="h-8 px-3 text-[9px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors">
              Refine Graph
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Synthesis Lab */}
      <Card className="flex-1 bg-card/30 border-border/50 backdrop-blur-xl rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        <CardHeader className="p-6">
          <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
            <Zap className="w-3.5 h-3.5" /> Dimension Synthesis Lab
          </CardTitle>
          <CardDescription className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground leading-tight">
            Transform notebook data into protocol-ready insights
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 space-y-8 overflow-y-auto pr-2 scrollbar-hide py-4">
            {/* 1. Synthesis Commands */}
            <SynthesisCommands onSynthesize={onSynthesize} />

            {/* 2. Notebook Source Intelligence */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 flex items-center gap-2">
                  <Database className="w-3.5 h-3.5" /> Notebook Intelligence
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onIngestSource('pdf')}
                    className="h-8 px-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 hover:text-primary bg-muted border border-border rounded-xl transition-all"
                  >
                    <Upload className="w-3 h-3 mr-2" /> Upload
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onIngestSource('url')}
                    className="h-8 px-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 hover:text-primary bg-muted border border-border rounded-xl transition-all"
                  >
                    <Link className="w-3 h-3 mr-2" /> Ingest
                  </Button>
                </div>
              </div>

              <div className="p-1 bg-muted/20 border border-border rounded-[2.5rem] overflow-hidden">
                {findings.length === 0 ? (
                  <div className="text-center py-12 px-6 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center mx-auto opacity-50">
                      <Beaker className="w-6 h-6 text-muted-foreground/30" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/30">Laboratory Empty</p>
                      <p className="text-[9px] font-bold text-muted-foreground/20 uppercase tracking-tighter">Add findings from Discovery Hub to begin</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div className="p-6 bg-primary/5 border-b border-primary/10 flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black uppercase tracking-widest text-foreground">{activeNotebook!.name}</h4>
                        <p className="text-[9px] font-bold text-primary uppercase tracking-widest">{findings.length} Unified Evidence Points</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
                        <Target className="w-4 h-4 text-primary" />
                      </div>
                    </div>

                    <ScrollArea className="h-[300px]">
                      <div className="p-6 space-y-4">
                        {findings.map((finding, idx) => (
                          <div key={idx} className="group/item flex items-start gap-4 p-4 rounded-2xl border border-border bg-card/40 hover:border-primary/30 hover:bg-card transition-all cursor-default relative overflow-hidden shadow-sm">
                            <div className="p-2.5 rounded-xl bg-muted border border-border text-muted-foreground/30 group-hover/item:text-primary group-hover/item:bg-primary/5 transition-all">
                              {finding.type === 'clinical_trial' || finding.type === 'ClinicalTrial' ? <Database className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 truncate max-w-[120px]">
                                  {finding.source || "External Source"}
                                </span>
                                <Badge variant="secondary" className="bg-primary/10 text-[8px] font-black text-primary h-4 px-2 rounded-sm border-none">
                                  SCORE: {92 - idx * 4}
                                </Badge>
                              </div>
                              <p className="text-[11px] font-bold text-foreground line-clamp-2 leading-relaxed tracking-tight group-hover/item:text-primary transition-colors">
                                {finding.title}
                              </p>
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {finding.entities?.slice(0, 2).map((ent: string, i: number) => (
                                  <span key={i} className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground/40">
                                    {ent}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>

                    <div className="p-6 pt-4 border-t border-border">
                      <Button
                        className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest shadow-premium group transition-all active:scale-[0.98]"
                        onClick={() => onSynthesize('brief')}
                        disabled={isThinking}
                      >
                        {isThinking ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Zap className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                        )}
                        Generate Scientific Brief
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-border">
            <div className="p-3 bg-card border border-primary/20 rounded-[2rem] flex items-center gap-4 group focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/5 transition-all shadow-premium">
              <div className="p-2 rounded-xl bg-primary/10">
                <BrainCircuit className="w-4 h-4 text-primary" />
              </div>
              <Input
                placeholder="Query notebook intelligence..."
                className="flex-1 bg-transparent border-none text-xs font-bold focus-visible:ring-0 placeholder:text-muted-foreground/30 px-0 h-8"
              />
              <Button variant="ghost" size="icon" className="h-10 w-10 p-0 rounded-2xl bg-muted border border-border text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
