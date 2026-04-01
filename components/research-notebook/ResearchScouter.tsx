"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Search, 
  Sparkles, 
  Dna, 
  Beaker, 
  FileSearch, 
  Globe, 
  Database,
  ShieldCheck,
  Cpu,
  ArrowRight,
  Zap,
  Filter,
  Calendar,
  Users,
  Microscope,
  ChevronDown,
  Activity
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"

interface ResearchScouterProps {
  onSearch: (query: string, focus: string, filters?: any) => void
  isSearching: boolean
}

export function ResearchScouter({ onSearch, isSearching }: ResearchScouterProps) {
  const [query, setQuery] = useState("")
  const [activeFocus, setActiveFocus] = useState("multimodal")
  const [showFilters, setShowFilters] = useState(false)
  
  // Filter States
  const [evidenceLevel, setEvidenceLevel] = useState("all")
  const [population, setPopulation] = useState("human")
  const [timeHorizon, setTimeHorizon] = useState("all")

  const strategies = [
    { id: 'helix-weighted', label: 'Helix Weighted', description: 'Balanced heuristic (Authority + Recency + Fit)', icon: <Sparkles className="w-3.5 h-3.5 text-primary" /> },
    { id: 'impact-factor', label: 'Impact Factor', description: 'Priority on high-citation major journals', icon: <Zap className="w-3.5 h-3.5 text-amber-500" /> },
    { id: 'recent-only', label: 'Recent Only', description: 'Focus on 2023-2024 publications', icon: <Cpu className="w-3.5 h-3.5 text-blue-500" /> },
    { id: 'clinical-first', label: 'Clinical First', description: 'Prioritize NCT results and trial registries', icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> }
  ]

  const themes = [
    { id: 'multimodal', label: 'Multimodal (All)', icon: <Globe className="w-3.5 h-3.5" />, color: "text-blue-500" },
    { id: 'genomics', label: 'Genomics & Omics', icon: <Dna className="w-3.5 h-3.5" />, color: "text-rose-500" },
    { id: 'clintrials', label: 'Clinical Trials', icon: <FileSearch className="w-3.5 h-3.5" />, color: "text-amber-500" },
    { id: 'dbsearch', label: 'Database Deep Search', icon: <Database className="w-3.5 h-3.5" />, color: "text-emerald-500" }
  ]

  const [activeStrategy, setActiveStrategy] = useState("helix-weighted")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    
    onSearch(query, activeStrategy, {
      evidenceLevel,
      population,
      timeHorizon,
      focus: activeFocus
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
          <div className="space-y-1">
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Research Notebook
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground/60">
                  Think bigger. Search faster.
              </p>
          </div>
          
          <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-3 h-6 text-[9px] font-black uppercase tracking-widest shadow-sm">
                Focus: {themes.find(t => t.id === activeFocus)?.label.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-3 h-6 text-[9px] font-black uppercase tracking-widest shadow-sm truncate max-w-[180px]">
                Method: {strategies.find(s => s.id === activeStrategy)?.label.split(' ')[0].toUpperCase()}
              </Badge>
          </div>
      </div>

      <form onSubmit={handleSubmit} className="relative group">
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity" />
          
          <div className="relative flex items-center gap-3 p-2 bg-card/50 border border-border/80 rounded-[2rem] shadow-premium backdrop-blur-xl group-focus-within:border-primary/40 transition-all">
              <div className="pl-4">
                  <Search className="w-5 h-5 text-muted-foreground/30 group-focus-within:text-primary transition-colors" />
              </div>
              <Input 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search research topics, biological pathways, clinical compounds..." 
                className="flex-1 bg-transparent border-none focus-visible:ring-0 text-sm font-bold placeholder:text-muted-foreground/50 h-12"
              />
              
              <div className="flex items-center gap-2 pr-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowFilters(!showFilters)}
                    className={cn(
                        "w-10 h-10 rounded-full transition-all",
                        showFilters ? "bg-primary/10 text-primary" : "text-muted-foreground/40 hover:bg-muted"
                    )}
                  >
                    <Filter className="w-4 h-4" />
                  </Button>
                  
                  <Separator orientation="vertical" className="h-6 bg-border/40 mx-1" />
                  
                  <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            className="h-10 px-4 rounded-full text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
                          >
                              {strategies.find(s => s.id === activeStrategy)?.label}
                              <ChevronDown className="w-3 h-3 opacity-30" />
                          </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-72 bg-card/90 backdrop-blur-md rounded-2xl p-1.5 border-border/50">
                          <div className="px-3 py-2">
                              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 mb-2">Discovery Strategy</p>
                              <div className="space-y-1">
                                  {strategies.map((strategy) => (
                                      <DropdownMenuItem 
                                        key={strategy.id}
                                        onClick={() => setActiveStrategy(strategy.id)}
                                        className={cn(
                                            "flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer",
                                            activeStrategy === strategy.id ? "bg-primary/10" : "hover:bg-muted"
                                        )}
                                      >
                                          <div className={cn(
                                              "p-1.5 rounded-lg flex-shrink-0",
                                              activeStrategy === strategy.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                          )}>
                                              {strategy.icon}
                                          </div>
                                          <div className="flex flex-col">
                                              <span className="text-[11px] font-bold text-foreground">{strategy.label}</span>
                                              <span className="text-[9px] text-muted-foreground/60 leading-tight">
                                                  {strategy.description}
                                              </span>
                                          </div>
                                          {activeStrategy === strategy.id && <Zap className="w-3 h-3 text-primary ml-auto fill-primary animate-pulse" />}
                                      </DropdownMenuItem>
                                  ))}
                              </div>
                          </div>
                      </DropdownMenuContent>
                  </DropdownMenu>

                  <Button 
                    type="submit"
                    disabled={isSearching || !query.trim()}
                    className="h-10 px-6 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 font-black text-[10px] uppercase tracking-widest"
                  >
                      {isSearching ? <Sparkles className="w-3 h-3 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                      {isSearching ? "Scouting..." : "Scout"}
                  </Button>
              </div>
          </div>
          
          {/* Scientific Filters Sub-header */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="overflow-hidden bg-muted/20 border border-border/40 rounded-[1.5rem] backdrop-blur-md shadow-inner"
              >
                  <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-3">
                           <div className="flex items-center justify-between px-1">
                               <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                                   <Activity className="w-3 h-3 text-blue-500" /> Evidence Level
                               </label>
                           </div>
                           <div className="flex flex-wrap gap-1.5">
                               {[
                                   { id: 'all', label: 'All Evidence' },
                                   { id: 'meta-analysis', label: 'Meta-Analysis' },
                                   { id: 'clinical-trial', label: 'Clinical Trials' }
                               ].map(f => (
                                   <button 
                                     key={f.id}
                                     type="button"
                                     onClick={() => setEvidenceLevel(f.id)}
                                     className={cn(
                                         "px-3 py-1.5 rounded-lg border text-[8px] font-black uppercase tracking-widest transition-all",
                                         evidenceLevel === f.id ? "bg-blue-500/10 text-blue-600 border-blue-500/30" : "bg-transparent text-muted-foreground/40 border-transparent hover:border-border/60 hover:text-muted-foreground/60"
                                     )}
                                   >
                                       {f.label}
                                   </button>
                               ))}
                           </div>
                      </div>

                      <div className="space-y-3 md:border-l md:border-border/40 md:pl-6">
                           <div className="flex items-center justify-between px-1">
                               <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                                   <Microscope className="w-3 h-3 text-rose-500" /> Study Model
                               </label>
                           </div>
                           <div className="flex flex-wrap gap-1.5">
                               {[
                                   { id: 'human', label: 'Human' },
                                   { id: 'animal', label: 'In-Vivo' },
                                   { id: 'in-vitro', label: 'In-Vitro' }
                               ].map(f => (
                                   <button 
                                     key={f.id}
                                     type="button"
                                     onClick={() => setPopulation(f.id)}
                                     className={cn(
                                         "px-3 py-1.5 rounded-lg border text-[8px] font-black uppercase tracking-widest transition-all",
                                         population === f.id ? "bg-rose-500/10 text-rose-600 border-rose-500/30" : "bg-transparent text-muted-foreground/40 border-transparent hover:border-border/60 hover:text-muted-foreground/60"
                                     )}
                                   >
                                       {f.label}
                                   </button>
                               ))}
                           </div>
                      </div>

                      <div className="space-y-3 md:border-l md:border-border/40 md:pl-6">
                           <div className="flex items-center justify-between px-1">
                               <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                                   <Calendar className="w-3 h-3 text-emerald-500" /> Time Horizon
                               </label>
                           </div>
                           <div className="flex flex-wrap gap-1.5">
                               {[
                                   { id: '2024', label: '2024 Only' },
                                   { id: 'recent', label: 'Last 12mo' },
                                   { id: 'all', label: 'All History' }
                               ].map(f => (
                                   <button 
                                     key={f.id}
                                     type="button"
                                     onClick={() => setTimeHorizon(f.id)}
                                     className={cn(
                                         "px-3 py-1.5 rounded-lg border text-[8px] font-black uppercase tracking-widest transition-all",
                                         timeHorizon === f.id ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : "bg-transparent text-muted-foreground/40 border-transparent hover:border-border/60 hover:text-muted-foreground/60"
                                     )}
                                   >
                                       {f.label}
                                   </button>
                               ))}
                           </div>
                      </div>
                  </div>
                  
                  {/* Mission Selector Bar */}
                  <div className="px-5 py-3 border-t border-border/20 flex gap-2 overflow-x-auto no-scrollbar">
                      {themes.map(t => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveFocus(t.id)}
                            className={cn(
                                "flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                activeFocus === t.id ? "bg-primary text-primary-foreground shadow-md" : "bg-muted/40 text-muted-foreground hover:bg-muted"
                            )}
                          >
                              {t.icon} {t.label}
                          </button>
                      ))}
                  </div>
              </motion.div>
            )}
          </AnimatePresence>
      </form>
    </div>
  )
}
