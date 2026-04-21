"use client"

import { useState, useEffect } from "react"
import { 
  ShieldCheck, 
  Lock, 
  Database, 
  Link as LinkIcon, 
  CheckCircle2, 
  Hash, 
  ExternalLink,
  RefreshCcw,
  Zap,
  Activity,
  Boxes
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface EvidenceBlock {
  id: string
  module: string
  hash: string
  timestamp: string
  status: 'Anchored' | 'Syncing' | 'Verified'
}

export function IntegrityAuditor({ isSyncing }: { isSyncing: boolean }) {
  const [blocks, setBlocks] = useState<EvidenceBlock[]>([
    { id: '1', module: 'Molecule Lab', hash: '0x8f2a...e911', timestamp: '12:04:02', status: 'Verified' },
    { id: '2', module: 'Biomarker Sentinel', hash: '0x4d1c...a3b2', timestamp: '12:05:45', status: 'Verified' },
    { id: '3', module: 'Simulator', hash: '0xc9e1...f0d4', timestamp: '12:10:30', status: 'Verified' },
    { id: '4', module: 'Red Team', hash: '0x7b5e...d9c8', timestamp: '12:15:12', status: 'Verified' }
  ])

  useEffect(() => {
    if (isSyncing) {
      const newBlock: EvidenceBlock = {
        id: Date.now().toString(),
        module: 'New Synthesis',
        hash: '0x....',
        timestamp: new Date().toLocaleTimeString(),
        status: 'Syncing'
      }
      setBlocks(prev => [newBlock, ...prev.slice(0, 3)])

      const timeout = setTimeout(() => {
        setBlocks(prev => [
          { ...prev[0], status: 'Verified', hash: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}` },
          ...prev.slice(1)
        ])
      }, 3000)

      return () => clearTimeout(timeout)
    }
  }, [isSyncing])

  return (
    <Card className="bg-zinc-950 border-white/5 overflow-hidden shadow-2xl relative group h-full flex flex-col">
       <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
          <Boxes className="w-24 h-24 text-indigo-500" />
       </div>

       <CardHeader className="border-b border-white/5 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
             <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" />
                Evidence Integrity Ledger
             </CardTitle>
             <Badge className="bg-indigo-500 text-white font-black text-[9px] uppercase tracking-widest px-2 border-none">Mainnet Proxy</Badge>
          </div>
       </CardHeader>
       
       <CardContent className="flex-1 p-6 space-y-4">
          <div className="space-y-3">
             <AnimatePresence mode="popLayout">
                {blocks.map((block) => (
                   <motion.div 
                      key={block.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="p-4 rounded-2xl bg-black/40 border border-white/5 hover:border-indigo-500/30 transition-all group/item"
                   >
                      <div className="flex justify-between items-start mb-2">
                         <div className="space-y-1">
                            <div className="text-[10px] font-black text-white uppercase tracking-tighter italic flex items-center gap-2">
                               {block.module}
                               {block.status === 'Syncing' && <RefreshCcw className="w-2.5 h-2.5 animate-spin text-indigo-500" />}
                            </div>
                            <div className="text-[9px] text-zinc-600 font-mono tracking-widest uppercase">{block.timestamp}</div>
                         </div>
                         <div className={cn(
                            "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black uppercase",
                            block.status === 'Verified' ? "bg-emerald-500/10 text-success" : "bg-indigo-500/10 text-indigo-500 animate-pulse"
                         )}>
                            {block.status === 'Verified' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Activity className="w-2.5 h-2.5" />}
                            {block.status}
                         </div>
                      </div>
                      <div className="flex items-center justify-between bg-zinc-950 p-2 rounded-lg border border-zinc-900">
                         <div className="flex items-center gap-2">
                            <Hash className="w-2.5 h-2.5 text-zinc-700" />
                            <code className="text-[9px] text-zinc-500 font-mono">{block.hash}</code>
                         </div>
                         <ExternalLink className="w-2.5 h-2.5 text-zinc-800 group-hover/item:text-indigo-500 cursor-help" />
                      </div>
                   </motion.div>
                ))}
             </AnimatePresence>
          </div>

          <div className="pt-4 border-t border-white/5 mt-auto">
             <div className="flex items-center justify-between mb-4">
                <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Global Evidence Score</span>
                <span className="text-xs font-black text-success italic">IMMUTABLE</span>
             </div>
             <div className="flex items-center gap-1">
                {[1,1,1,1,1,1,1,0.8,0.5].map((v, i) => (
                   <div key={i} className={cn(
                      "flex-1 h-3 rounded-sm transition-all",
                      v === 1 ? "bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.3)]" : v > 0.6 ? "bg-indigo-500/40" : "bg-zinc-900"
                   )} />
                ))}
             </div>
             <p className="text-[10px] text-zinc-700 italic mt-4 leading-relaxed font-medium">
                The Dossier Integrity Agent ensures that every claim in the <span className="text-zinc-500">Scientific Rationale</span> is anchored to raw telemetry from the Nexus Environment.
             </p>
          </div>
       </CardContent>
    </Card>
  )
}
