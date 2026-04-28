'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/atomic/page-header';
import { 
  Database, 
  Search, 
  Filter, 
  History, 
  ShieldCheck, 
  ExternalLink, 
  Download, 
  MoreVertical,
  Table as TableIcon,
  Image as FigureIcon,
  FileText,
  ChevronRight,
  Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useDossierTabs } from '@/hooks/use-dossier-tabs';

// Mock Data for the Data Room
const ASSETS = [
  {
    id: 'ast_001',
    title: 'PFS by Subgroup (Intent-to-Treat)',
    type: 'Table',
    indication: 'NSCLC',
    drug: 'Asset-X',
    confidence: 0.98,
    version: 'v2.1',
    lastModified: '2024-04-24',
    hash: 'sha256:8f3a...b2e1',
    status: 'Verified'
  },
  {
    id: 'ast_002',
    title: 'Kaplan-Meier Curve: OS Comparison',
    type: 'Figure',
    indication: 'NSCLC',
    drug: 'Asset-X',
    confidence: 0.95,
    version: 'v1.0',
    lastModified: '2024-04-20',
    hash: 'sha256:c1d4...f9a0',
    status: 'AI-Generated'
  },
  {
    id: 'ast_003',
    title: 'Adverse Events (Grade 3+)',
    type: 'Table',
    indication: 'Safety',
    drug: 'Daratumumab',
    confidence: 0.99,
    version: 'v3.4 (Latest)',
    lastModified: '2024-04-25',
    hash: 'sha256:e5b2...d1c3',
    status: 'Clinical-Approved'
  }
];

export default function DataRoomPage() {
  const tabs = useDossierTabs();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<any>(null);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        title="Scientific"
        secondaryTitle="Data Room"
        description="Centralized vault for addressable scientific assets with cryptographic provenance."
        badge="Vault"
        badgeVariant="indigo"
        icon={Database}
        tabs={tabs}
      >
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Search assets by UID, drug, or hash..." 
              className="w-80 bg-muted/40 dark:bg-black/40 border border-border/50 dark:border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs font-mono focus:outline-none focus:border-blue-500/50 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="p-2.5 bg-muted/50 dark:bg-secondary/20 border border-border/50 dark:border-white/10 rounded-xl hover:bg-muted dark:hover:bg-white/5 transition-colors">
            <Filter className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-12 gap-8">
        {/* Assets List */}
        <div className={cn(
          "transition-all duration-500",
          selectedAsset ? "col-span-12 lg:col-span-7" : "col-span-12"
        )}>
          <div className="bg-card/40 dark:bg-white/[0.03] backdrop-blur-xl border border-border/50 dark:border-white/[0.08] rounded-[2rem] overflow-hidden shadow-xl dark:shadow-2xl">
            <div className="px-8 py-5 bg-muted/20 dark:bg-white/[0.02] border-b border-border/50 dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                  Registry Index: {ASSETS.length} Entities
                </span>
                <div className="h-4 w-px bg-border dark:bg-white/10" />
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400/60 uppercase tracking-widest">Global Vault State: Synced</span>
              </div>
              <div className="flex gap-4">
                <button className="text-[10px] font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">Sync Pipeline</button>
              </div>
            </div>

            <div className="divide-y divide-white/[0.05]">
              {ASSETS.map((asset) => (
                <div 
                  key={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className={cn(
                    "px-8 py-5 flex items-center justify-between group cursor-pointer transition-all hover:bg-white/[0.04]",
                    selectedAsset?.id === asset.id ? "bg-blue-500/[0.08] relative" : ""
                  )}
                >
                  {selectedAsset?.id === asset.id && (
                    <motion.div layoutId="active-indicator" className="absolute left-0 w-1 h-full bg-blue-500" />
                  )}
                  <div className="flex items-center gap-6">
                    <div className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center border transition-all duration-500",
                      asset.type === 'Table' 
                        ? "bg-blue-500/10 border-blue-500/20 text-blue-400 group-hover:bg-blue-500/20" 
                        : "bg-violet-500/10 border-violet-500/20 text-violet-400 group-hover:bg-violet-500/20"
                    )}>
                      {asset.type === 'Table' ? <TableIcon className="w-5 h-5" /> : <FigureIcon className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-h2 text-lg text-foreground group-hover:text-primary transition-colors font-bold">{asset.title}</h4>
                        <span className="text-[9px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border/50 uppercase tracking-tighter font-bold">
                          {asset.id}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] font-mono text-muted-foreground uppercase tracking-wider font-medium">
                        <span className="text-blue-600 dark:text-blue-400 font-bold">{asset.drug}</span>
                        <span className="text-border">•</span>
                        <span>{asset.indication}</span>
                      </div>
                    </div>
                  </div>

                   <div className="flex items-center gap-12">
                    <div className="text-right hidden sm:block">
                      <div className="text-[9px] font-mono text-muted-foreground mb-1 font-bold">PROVENANCE HASH</div>
                      <div className="text-[11px] font-mono text-muted-foreground/60 group-hover:text-primary transition-colors tracking-tighter font-medium">
                        {asset.hash.substring(0, 16)}...
                      </div>
                    </div>
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.15em] border font-bold shadow-sm",
                      asset.status === 'Verified' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" :
                      asset.status === 'Clinical-Approved' ? "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400" : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                    )}>
                      {asset.status}
                    </div>
                    <ChevronRight className={cn(
                      "w-4 h-4 text-muted-foreground/30 transition-all",
                      selectedAsset?.id === asset.id ? "rotate-90 text-primary opacity-100" : "group-hover:translate-x-1 group-hover:text-primary/60"
                    )} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Asset Details Sidebar */}
        <AnimatePresence>
          {selectedAsset && (
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="col-span-12 lg:col-span-5 space-y-6"
            >
              {/* Main Preview */}
              <div className="bg-card/40 dark:bg-secondary/20 border border-border/50 dark:border-white/10 rounded-[2rem] p-8 space-y-6 shadow-xl dark:shadow-none">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em]">Asset Authenticated</span>
                    </div>
                    <h3 className="text-2xl font-h2 text-foreground">{selectedAsset.title}</h3>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 bg-muted dark:bg-white/5 rounded-lg hover:bg-muted/80 dark:hover:bg-white/10 transition-colors"><Download className="w-4 h-4" /></button>
                    <button className="p-2 bg-muted dark:bg-white/5 rounded-lg hover:bg-muted/80 dark:hover:bg-white/10 transition-colors"><MoreVertical className="w-4 h-4" /></button>
                  </div>
                </div>

                <div className="aspect-video bg-slate-900 dark:bg-black/40 border border-border dark:border-white/5 rounded-2xl flex items-center justify-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                    <button className="text-xs font-mono bg-white text-black px-4 py-2 rounded-lg flex items-center gap-2 hover:scale-105 transition-all">
                      <ExternalLink className="w-3 h-3" /> VIEW FULL SOURCE
                    </button>
                  </div>
                  {selectedAsset.type === 'Table' ? (
                    <div className="p-6 w-full space-y-4">
                       <div className="grid grid-cols-3 gap-4 border-b border-white/10 pb-2 text-[10px] font-mono text-white/40">
                         <span>PARAMETER</span>
                         <span>VALUE</span>
                         <span>UNIT</span>
                       </div>
                       <div className="grid grid-cols-3 gap-4 text-xs font-mono">
                         <div className="flex flex-col">
                          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-medium">Digital Signature</span>
                          <span className="text-[11px] font-mono text-foreground/80 truncate w-32">{selectedAsset.hash}</span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-medium">Certainty</span>
                          <span className="text-[11px] font-mono text-blue-600 font-bold">{(selectedAsset.confidence * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                       <div className="text-center pt-4">
                         <span className="text-[10px] font-mono text-muted-foreground uppercase">Scientific data rendering...</span>
                       </div>
                    </div>
                  ) : (
                    <FigureIcon className="w-12 h-12 text-white/5" />
                  )}
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                    <div className="text-[10px] font-mono text-text-muted mb-1">VERSION</div>
                    <div className="text-sm font-mono flex items-center gap-2">
                      {selectedAsset.version} <History className="w-3 h-3 text-white/40" />
                    </div>
                  </div>
                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                    <div className="text-[10px] font-mono text-text-muted mb-1">CERTAINTY</div>
                    <div className="text-sm font-mono text-green-400">{(selectedAsset.confidence * 100).toFixed(0)}%</div>
                  </div>
                </div>

                {/* Cryptographic Footprint */}
                <div className="p-6 bg-blue-500/5 border border-blue-500/20 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Fingerprint className="w-4 h-4" />
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400">Helix Blockchain Receipt</span>
                  </div>
                  <div className="text-[10px] font-mono text-muted-foreground/60 dark:text-white/40 break-all leading-relaxed">
                    {selectedAsset.hash}::signed_by_agent_0x3e2a::attested_by_physician_0xf1c9
                  </div>
                  <button className="w-full py-2 bg-blue-500/10 dark:bg-blue-500/20 hover:bg-blue-500/20 dark:hover:bg-blue-500/30 text-blue-600 dark:text-blue-400 text-[10px] font-mono uppercase tracking-[0.2em] rounded-xl transition-all">
                    Verify Immutable History
                  </button>
                </div>
              </div>

              {/* Related Citations */}
              <div className="bg-card/40 dark:bg-secondary/10 border border-border/50 dark:border-white/5 rounded-[2rem] p-8 shadow-lg dark:shadow-none">
                 <h4 className="text-sm font-mono uppercase tracking-[0.2em] text-muted-foreground mb-6 flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Connected Evidence
                 </h4>
                 <div className="space-y-4">
                    {[1, 2].map(i => (
                      <div key={i} className="flex items-center justify-between p-3 bg-muted/20 dark:bg-white/[0.02] rounded-xl border border-border/50 dark:border-white/5 hover:border-blue-500/30 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-muted dark:bg-white/5 rounded-lg flex items-center justify-center text-[10px] font-bold">P{i}</div>
                          <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Study-00{i}_Final_Report.pdf</span>
                        </div>
                        <ExternalLink className="w-3 h-3 text-border dark:text-white/20" />
                      </div>
                    ))}
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
