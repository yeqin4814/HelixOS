'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search, AlertCircle, Loader2, Zap, FileStack, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/atomic/button';
import { cn } from '@/lib/utils';

/**
 * EmptyState Component
 * Shows when no search has been performed yet
 */
export function EmptyState() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative group overflow-hidden rounded-[2.5rem] border border-white/20 bg-white/5 backdrop-blur-2xl p-16 text-center flex flex-col items-center gap-8 transition-all duration-700 hover:shadow-[0_0_50px_-12px_rgba(var(--primary-rgb),0.3)]"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center relative z-10 group-hover:scale-110 group-hover:rotate-3 transition-all duration-700 ease-out">
        <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <Search className="w-10 h-10 text-primary relative z-10" />
      </div>
      
      <div className="space-y-3 relative z-10">
        <h3 className="text-3xl font-black uppercase tracking-[0.3em] text-primary/80 font-fira">
          Ready for Discovery
        </h3>
        <p className="text-muted-foreground/60 max-w-sm text-sm leading-relaxed font-medium">
          Enter a clinical query above to orchestrate a multi-source retrieval across PubMed, ClinicalTrials, and Cochrane registries.
        </p>
      </div>

      <div className="flex gap-6 items-center relative z-10 pt-4">
        <div className="flex -space-x-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="w-10 h-10 rounded-2xl bg-background/40 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
            </div>
          ))}
        </div>
        <div className="h-8 w-px bg-border/40" />
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/40 leading-none">
          Agentic Mesh Standby
        </span>
      </div>
    </motion.div>
  );
}

/**
 * LoadingState Component
 * Shows while search is in progress
 */
export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-50" />
      
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse-subtle" />
        <div className="relative w-20 h-20 rounded-[2rem] bg-background border border-primary/20 flex items-center justify-center shadow-glow overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 animate-beam" />
          <Loader2 className="w-8 h-8 text-primary animate-spin-slow" />
        </div>
      </div>

      <div className="text-center space-y-4 relative z-10">
        <h3 className="text-2xl font-black uppercase tracking-[0.4em] text-foreground font-fira animate-pulse-subtle">
          Orchestrating Discovery
        </h3>
        <div className="flex flex-col items-center gap-2">
          <p className="text-muted-foreground/60 text-[11px] font-black uppercase tracking-widest">
            Scanning Medical Registries & Agentic Web Scouting
          </p>
          <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
              className="w-1/2 h-full bg-primary"
            />
          </div>
          <span className="text-[9px] font-bold text-primary/40 uppercase tracking-tighter mt-2">
            Multi-Source Synthesis in Progress
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * ErrorState Component
 */
export function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-[2.5rem] border border-destructive/20 bg-destructive/5 backdrop-blur-xl p-12 text-center flex flex-col items-center gap-6"
    >
      <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <ShieldAlert className="w-8 h-8 text-destructive" />
      </div>
      
      <div className="space-y-2">
        <h3 className="text-xl font-black uppercase tracking-widest text-destructive/80 font-fira">
          Mesh Connection Failed
        </h3>
        <p className="text-destructive/60 max-w-sm text-sm font-medium">
          {error}
        </p>
      </div>

      <Button 
        onClick={onRetry} 
        variant="outline" 
        className="border-destructive/20 hover:bg-destructive/10 text-destructive font-black uppercase tracking-widest text-[10px] h-10 px-6 rounded-xl"
      >
        Retry Mission
      </Button>
    </motion.div>
  );
}

/**
 * NoResultsState Component
 */
export function NoResultsState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-20 h-20 rounded-3xl bg-muted/40 flex items-center justify-center mb-8 border border-border/10">
        <Search className="w-8 h-8 text-muted-foreground/20" />
      </div>
      <h3 className="text-xl font-black uppercase tracking-widest text-foreground/80 font-fira mb-3">
        Zero Findings
      </h3>
      <p className="text-muted-foreground/60 max-w-sm text-sm leading-relaxed font-medium">
        No studies found matching <span className="text-primary font-bold">"{query}"</span>. Try refining your parameters or using broader medical entities.
      </p>
    </div>
  );
}

/**
 * PartialResultsWarning Component
 */
export function PartialResultsWarning({ failedSources }: { failedSources: string[] }) {
  const sourceNames = failedSources.map((s) => {
    switch (s) {
      case 'pubmed': return 'PubMed';
      case 'clinical-trials': return 'ClinicalTrials.gov';
      case 'cochrane': return 'Cochrane Library';
      default: return s;
    }
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 p-6 glass-violet rounded-3xl flex items-start gap-4 border-violet-500/10 shadow-lg shadow-violet-500/5"
    >
      <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center flex-shrink-0">
        <Zap className="w-5 h-5 text-violet-500" />
      </div>
      <div>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
          Source Degradation Detected
        </p>
        <p className="text-sm text-muted-foreground/80 mt-1.5 font-medium leading-relaxed">
          The agentic mesh completed with partial results. <span className="text-foreground font-bold">{sourceNames.join(', ')}</span> temporarily unreachable. Results shown for remaining active nodes.
        </p>
      </div>
    </motion.div>
  );
}

