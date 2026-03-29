"use client"

import { useState } from "react"
import { motion } from "framer-motion"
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
  Filter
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
  onSearch: (query: string, focus: string) => void
  isSearching: boolean
}

export function ResearchScouter({ onSearch, isSearching }: ResearchScouterProps) {
  const [query, setQuery] = useState("")
  const [activeFocus, setActiveFocus] = useState("multimodal")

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
    // Combine Focus and Strategy for more context? Or keep them separate.
    onSearch(query, activeStrategy)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
          <div className="space-y-1">
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Biomedical Scout
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground/40">
                  Global discovery across journals, trials, and omics databases
              </p>
          </div>
          
          <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-3 h-6 text-[9px] font-black uppercase tracking-widest shadow-sm">
                Mission: {activeFocus.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-3 h-6 text-[9px] font-black uppercase tracking-widest shadow-sm">
                Method: {strategies.find(s => s.id === activeStrategy)?.label.toUpperCase()}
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
                  <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-10 px-4 rounded-2xl bg-muted border border-border text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all">
                              <Filter className="w-3.5 h-3.5 mr-2" /> Focus
                          </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border-border text-foreground w-64 backdrop-blur-xl rounded-2xl p-2 shadow-premium">
                          <p className="px-3 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Mission Focus</p>
                          {themes.map(t => (
                            <DropdownMenuItem 
                                key={t.id} 
                                onClick={() => setActiveFocus(t.id)}
                                className={cn(
                                    "gap-3 rounded-xl focus:bg-primary/10 focus:text-primary font-bold text-[11px] uppercase tracking-wider h-10 px-3",
                                    activeFocus === t.id && "bg-primary/5 text-primary"
                                )}
                            >
                                <span className={t.color}>{t.icon}</span>
                                {t.label}
                            </DropdownMenuItem>
                          ))}
                          
                          <Separator className="my-2 bg-border/50" />
                          <p className="px-3 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Weighting Strategy</p>
                          {strategies.map(s => (
                            <DropdownMenuItem 
                                key={s.id} 
                                onClick={() => setActiveStrategy(s.id)}
                                className={cn(
                                    "flex flex-col items-start gap-0.5 rounded-xl focus:bg-primary/10 focus:text-primary font-bold h-auto py-2.5 px-3",
                                    activeStrategy === s.id && "bg-primary/5 text-primary"
                                )}
                            >
                                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider">
                                    {s.icon}
                                    {s.label}
                                </div>
                                <span className="text-[9px] text-muted-foreground font-medium normal-case ml-5.5 pl-5">{s.description}</span>
                            </DropdownMenuItem>
                          ))}
                      </DropdownMenuContent>
                  </DropdownMenu>

                  <Button 
                    type="submit"
                    disabled={isSearching || !query.trim()}
                    className="h-10 px-6 rounded-2xl bg-[#0460A9] hover:bg-[#034d8a] text-white font-black uppercase tracking-widest text-[10px] shadow-premium transition-all active:scale-95"
                  >
                    {isSearching ? (
                        <div className="flex items-center gap-2">
                             <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> SCOUTING...
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                             Deploy Scout <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                    )}
                  </Button>
              </div>
          </div>
      </form>

      <div className="flex items-center gap-2">
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Trending Insights</span>
          <div className="flex flex-wrap gap-2">
            {['eGFR decline biomarkers', 'SGLT2 mechanism of action', 'Cardiorenal composite trials', 'FDA renal outcome policy'].map(tag => (
              <Badge 
                key={tag}
                variant="ghost" 
                className="bg-muted text-muted-foreground hover:bg-muted/80 text-[8px] font-black uppercase tracking-widest cursor-pointer transition-all border border-border"
                onClick={() => setQuery(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
      </div>
    </div>
  )
}
