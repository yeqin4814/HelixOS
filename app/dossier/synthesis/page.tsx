'use client';

import React, { useState, useCallback, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  Handle, 
  Position, 
  NodeProps,
  Edge,
  Node,
  addEdge,
  Connection,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/atomic/page-header';
import { Info, BarChart3, TrendingUp, AlertTriangle, CheckCircle2, Microscope, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDossierTabs } from '@/hooks/use-dossier-tabs';
import { SynthesisSidebar } from '../../../components/dossier/synthesis-sidebar';

// --- Custom Nodes ---

const EvidenceNode = ({ data }: NodeProps) => {
  // Glow based on GRADE certainty
  const certaintyColors: any = {
    'High': 'border-blue-500/50 text-blue-400 bg-blue-500/[0.05]',
    'Moderate': 'border-violet-500/30 text-violet-400 bg-violet-500/[0.03]',
    'Low': 'border-white/10 text-text-muted opacity-60 bg-white/[0.02]',
  };

  return (
    <div className={cn(
      "px-5 py-4 rounded-2xl border backdrop-blur-xl min-w-[220px] transition-all duration-500 group/node",
      certaintyColors[data.certainty] || 'border-white/10'
    )}>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-white/20 border-none !-bottom-1" />
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[8px] font-mono uppercase tracking-[0.2em] opacity-50">Study Entity</span>
          <div className={cn(
            "px-1.5 py-0.5 rounded text-[8px] font-mono border",
            data.certainty === 'High' ? "bg-blue-500/10 border-blue-500/20" : "bg-white/5 border-white/10"
          )}>
            {data.certainty}
          </div>
        </div>
        <h4 className="text-[13px] font-h2 leading-snug text-white/90 group-hover/node:text-white transition-colors">{data.title}</h4>
        <div className="flex items-center justify-between mt-1 pt-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-text-muted font-mono bg-white/5 px-1.5 py-0.5 rounded">N={data.sampleSize}</span>
          </div>
          <span className="text-[9px] text-blue-400/80 font-mono tracking-tighter uppercase">{data.effectSize}</span>
        </div>
      </div>
    </div>
  );
};

const OutcomeNode = ({ data }: NodeProps) => {
  return (
    <div className="px-8 py-6 rounded-[2rem] border border-white/[0.08] bg-black/40 backdrop-blur-2xl min-w-[280px] shadow-2xl relative overflow-hidden group/outcome">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.03] to-transparent opacity-50" />
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-blue-500/40 border-none !-top-1" />
      <div className="flex flex-col gap-4 relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-mono uppercase tracking-[0.3em] text-blue-400/60 font-bold">Clinical Endpoint</span>
          <TrendingUp className="w-4 h-4 text-blue-400" />
        </div>
        <div>
          <h3 className="text-lg font-h1 text-white/95 mb-1">{data.label}</h3>
          <p className="text-[10px] text-text-muted font-mono opacity-50 italic">Aggregate Bayesian Inference</p>
        </div>
        <div className="space-y-2">
           <div className="flex justify-between items-end">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Statistical Power</span>
              <span className="text-[14px] font-mono font-bold text-blue-400">{data.confidence}%</span>
           </div>
           <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${data.confidence || 0}%` }}
                transition={{ duration: 2, ease: "circOut" }}
                className="h-full bg-gradient-to-r from-blue-600 to-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]" 
              />
           </div>
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  evidence: EvidenceNode,
  outcome: OutcomeNode,
};

// --- Main Page Component ---

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'evidence',
    data: { title: 'TRIAL-001: Next-Gen TKI Efficacy', certainty: 'High', sampleSize: 1200, effectSize: 'HR 0.62' },
    position: { x: 100, y: 100 },
  },
  {
    id: '2',
    type: 'evidence',
    data: { title: 'RETRO-A: Observational Cohort 2025', certainty: 'Low', sampleSize: 450, effectSize: 'HR 0.78' },
    position: { x: 400, y: 150 },
  },
  {
    id: '3',
    type: 'evidence',
    data: { title: 'EURO-B: Multi-Center Phase II', certainty: 'Moderate', sampleSize: 210, effectSize: 'HR 0.68' },
    position: { x: 700, y: 100 },
  },
  {
    id: 'out-1',
    type: 'outcome',
    data: { label: 'Overall Survival (OS) at 24m', confidence: 74 },
    position: { x: 350, y: 400 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-out1', source: '1', target: 'out-1', animated: true, style: { stroke: '#22C55E' } },
  { id: 'e2-out1', source: '2', target: 'out-1', animated: false, style: { stroke: '#94A3B8', opacity: 0.3 } },
];

export default function SynthesisPage() {
  const tabs = useDossierTabs();
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#22C55E' } }, eds)),
    []
  );

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] overflow-hidden pt-4 px-8 space-y-6 animate-in fade-in duration-700">
      <PageHeader
        title="Appraisal"
        secondaryTitle="Canvas"
        description="GRADE-weighted evidence mapping and dynamic meta-analysis. Drag studies to Outcome nodes to update confidence."
        badge="Synthesis Mode"
        badgeVariant="emerald"
        icon={Microscope}
        tabs={tabs}
      >
        <div className="flex gap-2">
           <button className="px-6 py-2.5 bg-secondary/50 rounded-xl border border-white/10 text-xs font-mono font-bold hover:bg-white/5 transition-all active:scale-95 flex items-center gap-2 group">
             <Layers className="w-3.5 h-3.5 text-text-muted group-hover:text-white transition-colors" /> RECALCULATE FOREST
           </button>
           <button className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-mono font-bold hover:bg-emerald-600 shadow-xl shadow-emerald-500/20 transition-all active:scale-95">
             EXPORT ANALYSIS
           </button>
        </div>
      </PageHeader>

      <div className="flex-1 flex gap-8 pb-6 overflow-hidden">
      {/* Evidence Appraisal Canvas */}
      <div className="flex-1 rounded-[3rem] border border-white/5 bg-white/[0.01] overflow-hidden relative group shadow-2xl">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onConnect={onConnect}
          fitView
          className="bg-dot-pattern"
        >
          <Background color="#1e293b" gap={24} size={1} />
          <Controls className="!bg-secondary/80 !backdrop-blur-xl !border-white/10 !fill-white !rounded-xl !overflow-hidden !m-4" />
          
          <Panel position="top-left" className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 m-6 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center gap-2 text-emerald-400">
               <Microscope className="w-4 h-4" />
               <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.3em]">
                 Appraisal Lab
               </h2>
            </div>
            <p className="text-[11px] text-text-muted font-mono leading-relaxed max-w-[200px] italic text-left">
              Drag study nodes to clinical endpoints to trigger Bayesian effect-size updates.
            </p>
          </Panel>

          <Panel position="bottom-center" className="bg-emerald-500/10 backdrop-blur-xl px-8 py-3 rounded-2xl border border-emerald-500/20 m-8 flex items-center gap-6 shadow-2xl">
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
               <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-400">Mesh Update Active</span>
             </div>
             <div className="w-px h-4 bg-emerald-500/20" />
             <span className="text-[10px] text-text-muted font-mono tracking-tight uppercase">Sensitivity analysis auto-sync enabled</span>
          </Panel>
        </ReactFlow>
      </div>

        {/* Synthesis Meta-Analysis Sidebar */}
        <SynthesisSidebar />
    </div>
  </div>
  );
}
