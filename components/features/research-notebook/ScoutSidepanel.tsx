"use client"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, Upload, Rocket } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { useState } from "react"
import { processScoutFinding } from "@/lib/actions/research/scout-actions"
import { toast } from "sonner"

export function ScoutSidepanel({ isOpen, onClose, notebookId }: { isOpen: boolean, onClose: () => void, notebookId?: string }) {
  const [brief, setBrief] = useState("")
  const [isLaunching, setIsLaunching] = useState(false)

  const handleLaunch = async () => {
    if (!brief) {
      toast.error("Please provide a mission brief.")
      return
    }
    
    if (!notebookId) {
      toast.error("Notebook context required for discovery missions.")
      return
    }
    
    setIsLaunching(true)
    // Simulate initial discovery pilot
    setTimeout(async () => {
      await processScoutFinding(notebookId, { 
        id: `scout-${Math.random().toString(36).substring(7)}`, 
        title: `Discovery: ${brief.substring(0, 30)}...`,
        relevance: 0.95,
        source: 'Agent Probe',
        findings: `Synthesized findings based on brief: ${brief}`
      })
      toast.success("Discovery mission launched! Results routing to Foundry.")
      setIsLaunching(false)
      onClose()
    }, 2000)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/60 backdrop-blur-md z-[499]"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div 
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-[450px] bg-card border-l border-border/50 shadow-2xl z-[500] p-10 flex flex-col overscroll-contain"
            role="dialog"
            aria-labelledby="scout-panel-title"
          >
            <div className="flex items-center justify-between mb-16">
               <div className="space-y-1">
                 <h2 id="scout-panel-title" className="text-2xl font-black uppercase tracking-tighter flex items-center gap-2 italic">
                   <Sparkles className="w-6 h-6 text-primary animate-pulse" aria-hidden="true" /> Discovery Agents
                 </h2>
                 <p className="text-[10px] font-black uppercase text-primary tracking-[0.2em] opacity-80">Autonomous Intelligence Probes</p>
               </div>
               <Button 
                variant="ghost" 
                size="icon" 
                onClick={onClose} 
                className="rounded-full hover:bg-muted/80"
                aria-label="Close Discovery Agents panel"
               >
                 <X className="w-5 h-5" />
               </Button>
            </div>
            
            <div className="flex-1 space-y-10">
              <div className="space-y-4">
                <label 
                  htmlFor="mission-brief" 
                  className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.3em] px-1 italic cursor-pointer"
                >
                  Mission Brief
                </label>
                <div className="relative group">
                    <textarea 
                      id="mission-brief"
                      name="mission-brief"
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      className="w-full h-48 bg-muted/30 border-2 border-border/40 rounded-[2rem] p-6 text-sm focus:ring-2 ring-primary/20 outline-none resize-none transition-all duration-300 group-hover:border-primary/20"
                      placeholder="Describe your research goal (e.g. Find latest clinical evidence for GLP-1 impact on CKD patients with heart failure)…"
                      spellCheck={true}
                      autoComplete="off"
                    />
                    <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-100 transition-opacity">
                         <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
                    </div>
                </div>
              </div>

              <div className="space-y-4">
                <span className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.3em] px-1 italic">Training Payload</span>
                <div 
                  role="button"
                  tabIndex={0}
                  className="p-8 border-2 border-dashed border-border/40 rounded-[2.5rem] bg-muted/5 flex flex-col items-center justify-center gap-4 group hover:bg-muted/10 hover:border-primary/30 transition-all cursor-pointer focus-visible:ring-2 ring-primary/20 outline-none"
                  aria-label="Upload training data CSV or JSON"
                >
                   <div className="p-4 rounded-2xl bg-background border border-border group-hover:scale-110 transition-transform">
                     <Upload className="w-6 h-6 text-primary" aria-hidden="true" />
                   </div>
                   <div className="text-center">
                     <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block">Batch Upload CSV / JSON</span>
                     <span className="text-[9px] text-muted-foreground/40 mt-1 block uppercase tracking-tight">Maximum 100 Topics</span>
                   </div>
                </div>
              </div>
            </div>

            <Button 
                onClick={handleLaunch}
                disabled={isLaunching}
                className="group w-full h-16 rounded-[2rem] bg-primary text-white font-black uppercase tracking-[0.3em] text-[11px] shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all overflow-hidden relative"
                aria-live="polite"
            >
              <div className="flex items-center justify-center gap-3 relative z-10">
                {isLaunching ? "Deploying Probes…" : "Launch Discovery Mission"} 
                <Rocket 
                  className={`w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 ${isLaunching ? "animate-bounce" : ""}`} 
                  aria-hidden="true"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-purple-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </Button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
