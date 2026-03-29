"use client"

import React, { useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  BrainCircuit, 
  Sparkles, 
  Share2, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  Zap,
  Globe,
  Database,
  Search,
  MessageSquare,
  FileText,
  Library,
  Upload,
  Link,
  Plus,
  FileSearch,
  Target,
  FlaskConical,
  LineChart,
  BarChart3,
  Dna,
  Beaker,
  Lightbulb,
  Loader2,
  Microscope,
  Activity,
  Stethoscope,
  Pill
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"

interface SynthesisLabProps {
  activeCollection: { 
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

interface GraphNode {
  id: string;
  label: string;
  type: 'finding' | 'entity';
  size: number;
  color: string;
  x: number;
  y: number;
}

interface GraphEdge {
  source: string;
  target: string;
  strength: number;
}

export function SynthesisLab({ activeCollection, isThinking, onSynthesize, onIngestSource }: SynthesisLabProps) {
  const dimensions = [
    { id: 'efficacy', label: 'Clinical Efficacy', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'safety', label: 'Safety Profile', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'mechanistic', label: 'Mechanistic Path', icon: <BrainCircuit className="w-3.5 h-3.5" /> },
    { id: 'comparative', label: 'Comparative Risk', icon: <Zap className="w-3.5 h-3.5" /> }
  ]

  // --- Intelligent Graph Logic ---
  const graphResult = useMemo(() => {
    if (!activeCollection || !activeCollection.findings || activeCollection.findings.length === 0) return { nodes: [], edges: [] };

    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];
    const entityMap = new Map<string, { count: number; sources: string[] }>();

    // 1. Extract Entities & Track Co-occurrence
    activeCollection.findings.forEach(finding => {
      finding.entities?.forEach(entity => {
        const entry = entityMap.get(entity) || { count: 0, sources: [] };
        entry.count += 1;
        if (!entry.sources.includes(finding.id)) entry.sources.push(finding.id);
        entityMap.set(entity, entry);
      });
    });

    // 2. Create Entity Nodes (Sorted by frequency)
    const sortedEntities = Array.from(entityMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 15);

    sortedEntities.forEach(([entity, data], i) => {
      const angle = (i / sortedEntities.length) * 2 * Math.PI;
      const radius = 140; 
      nodes.push({
        id: entity,
        label: entity,
        type: 'entity',
        size: 10 + data.count * 4,
        color: i % 4 === 0 ? '#fb7185' : i % 4 === 1 ? '#34d399' : i % 4 === 2 ? '#fbbf24' : '#38bdf8',
        x: 250 + Math.cos(angle) * radius,
        y: 250 + Math.sin(angle) * radius
      });
    });

    // 3. Create Finding Hub Node (Central)
    nodes.push({
      id: 'center',
      label: activeCollection.name,
      type: 'finding',
      size: 40,
      color: '#0460A9',
      x: 250,
      y: 250
    });

    // 4. Create Edges
    sortedEntities.forEach(([entity]) => {
      edges.push({ source: 'center', target: entity, strength: 1 });
      
      // Secondary links between entities that share sources
      sortedEntities.forEach(([otherEntity]) => {
        if (entity === otherEntity) return;
        const shared = entityMap.get(entity)!.sources.filter(s => 
          entityMap.get(otherEntity)!.sources.includes(s)
        );
        if (shared.length > 0) {
          edges.push({ source: entity, target: otherEntity, strength: 0.5 });
        }
      });
    });

    return { nodes, edges };
  }, [activeCollection]);

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Knowledge Graph Weighting View */}
      <Card className="bg-card/40 border-border/50 backdrop-blur-xl overflow-hidden rounded-[2.5rem] group shadow-premium relative">
        <CardHeader className="p-6 pb-2">
           <div className="flex items-center justify-between">
               <div className="space-y-1">
                <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                    <Share2 className="w-3.5 h-3.5" /> Collection Evidence Graph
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
           {/* Dynamic Graph Workspace */}
            <div className="relative aspect-square w-full rounded-[2rem] bg-muted/20 border border-border overflow-hidden group/graph">
              
              {!activeCollection || !activeCollection.findings || activeCollection.findings.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 opacity-30">
                    <div className="w-20 h-20 rounded-full border-2 border-dashed border-border animate-spin-slow" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Initializing Neural Lattice...</p>
                </div>
              ) : (
                <svg className="w-full h-full" viewBox="0 0 500 500">
                    <defs>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                            <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Edges */}
                    {graphResult.edges.map((edge, i) => {
                       const source = graphResult.nodes.find(n => n.id === edge.source);
                       const target = graphResult.nodes.find(n => n.id === edge.target);
                       if (!source || !target) return null;

                       return (
                         <motion.line 
                            key={`edge-${i}`}
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 0.1 }}
                            transition={{ duration: 1.5, delay: i * 0.02 }}
                            x1={source.x} y1={source.y}
                            x2={target.x} y2={target.y}
                            stroke={edge.strength === 1 ? "#0460A9" : "#45a2d1"}
                            strokeWidth={edge.strength}
                            strokeDasharray={edge.strength < 1 ? "4 4" : "0"}
                         />
                       )
                    })}

                    {/* Nodes */}
                    {graphResult.nodes.map((node, i) => (
                       <g key={`node-${i}`} className="group/node cursor-pointer">
                          <motion.circle 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 20, delay: i * 0.05 }}
                            cx={node.x} cy={node.y}
                            r={node.size / 2}
                            fill={node.color}
                            className="opacity-80 group-hover/node:opacity-100 transition-opacity"
                            filter="url(#glow)"
                          />
                          
                          {/* Inner Icon Representation */}
                          <foreignObject x={node.x - 8} y={node.y - 8} width="16" height="16" className="pointer-events-none opacity-50 group-hover/node:opacity-100">
                             <div className="text-white flex items-center justify-center">
                                {node.id === 'center' ? <BrainCircuit className="w-3.5 h-3.5" /> : 
                                 i % 4 === 0 ? <Microscope className="w-3 h-3" /> : 
                                 i % 4 === 1 ? <Pill className="w-3 h-3" /> : 
                                 <Activity className="w-3 h-3" />}
                             </div>
                          </foreignObject>

                          {/* Labels for Entities */}
                          {node.type === 'entity' && (
                             <motion.text 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: node.size > 14 ? 1 : 0 }}
                                x={node.x} y={node.y + node.size / 2 + 12}
                                textAnchor="middle"
                                className="text-[8px] font-black fill-muted-foreground uppercase tracking-tighter pointer-events-none"
                             >
                                {node.label.length > 12 ? node.label.slice(0, 10) + '...' : node.label}
                             </motion.text>
                          )}
                       </g>
                    ))}
                </svg>
              )}

               <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5 pointer-events-none">
                  <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md px-3 py-1 rounded-lg border border-border shadow-premium">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-black uppercase text-emerald-500 tracking-widest">Neural Link Active</span>
                  </div>
                  <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md px-3 py-1 rounded-lg border border-border shadow-premium">
                      <span className="text-[8px] font-black uppercase text-muted-foreground/80 tracking-widest">Nodes: {graphResult.nodes.length}</span>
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
                        {graphResult.nodes.slice(1, 2)[0]?.label || "N/A"}: Primary Driver identified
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
              <Sparkles className="w-3.5 h-3.5" /> Dimension Synthesis Lab
           </CardTitle>
           <CardDescription className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground leading-tight">
              Transform collection data into protocol-ready insights
           </CardDescription>
        </CardHeader>

        <CardContent className="px-6 flex-1 flex flex-col overflow-hidden">
           <div className="flex-1 space-y-8 overflow-y-auto pr-2 scrollbar-hide py-4">
              
              {/* 1. Synthesis Command Center */}
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Synthesis Command Center</span>
                    <Badge variant="outline" className="text-[9px] bg-primary/5 text-primary border-primary/20 font-black tracking-widest">AGENT_V4_READY</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'meta', label: 'Meta-Analysis', icon: <BarChart3 className="w-3.5 h-3.5" />, color: 'text-primary' },
                        { id: 'hypothesis', label: 'Hypothesis Gen', icon: <Lightbulb className="w-3.5 h-3.5" />, color: 'text-amber-600' },
                        { id: 'endpoints', label: 'Endpoint Harmonize', icon: <Target className="w-3.5 h-3.5" />, color: 'text-emerald-600' },
                        { id: 'mechanistic', label: 'Pathway Mapping', icon: <Dna className="w-3.5 h-3.5" />, color: 'text-rose-600' }
                      ].map(dim => (
                        <Button 
                          key={dim.id}
                          variant="outline" 
                          onClick={() => onSynthesize(dim.id)}
                          className="bg-card/50 border-border hover:border-primary/30 hover:bg-card text-[10px] font-bold uppercase tracking-widest h-auto py-5 px-4 flex flex-col gap-3 group transition-all rounded-[2rem] relative overflow-hidden shadow-sm"
                        >
                            <div className={cn("p-2.5 rounded-2xl bg-background border border-border group-hover:scale-110 transition-transform", dim.color)}>
                                {dim.icon}
                            </div>
                            <span className="text-foreground">{dim.label}</span>
                            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Sparkles className="w-3 h-3 text-primary/30" />
                            </div>
                        </Button>
                      ))}
                  </div>
              </div>

              {/* 2. Collection Source Intelligence */}
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 flex items-center gap-2">
                        <Database className="w-3.5 h-3.5" /> Collection Intelligence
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
                      {!activeCollection || !activeCollection.findings || activeCollection.findings.length === 0 ? (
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
                                    <h4 className="text-xs font-black uppercase tracking-widest text-foreground">{activeCollection.name}</h4>
                                    <p className="text-[9px] font-bold text-primary uppercase tracking-widest">{activeCollection.findings.length} Unified Evidence Points</p>
                                </div>
                                <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
                                    <Target className="w-4 h-4 text-primary" />
                                </div>
                            </div>

                              <ScrollArea className="h-[300px]">
                                <div className="p-6 space-y-4">
                                    {activeCollection.findings.map((finding, idx) => (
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
                        placeholder="Query collection intelligence..." 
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
