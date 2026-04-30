"use client"

import { motion } from "framer-motion"
import { 
  Users, 
  Stethoscope, 
  Layers, 
  TrendingDown, 
  Plus, 
  X,
  Sparkles,
  Search,
  Zap,
  Microscope,
  Database
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { useState } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/atomic/tooltip"

export interface PICOData {
  population: string[]
  intervention: string[]
  comparison: string[]
  outcome: string[]
}

interface PICOContextProps {
  data: PICOData
  onAdd: (category: keyof PICOData, value: string) => void
  onRemove: (category: keyof PICOData, value: string) => void
  onSearch: () => void
  isSearching: boolean
}

export function PICOContext({ data, onAdd, onRemove, onSearch, isSearching }: PICOContextProps) {
  const categories: { key: keyof PICOData; label: string; icon: any; color: string; desc: string }[] = [
    { key: "population", label: "Population", icon: Users, color: "text-blue-400 border-blue-400/20 bg-blue-400/5", desc: "Patient demographics, condition, setting" },
    { key: "intervention", label: "Intervention", icon: Microscope, color: "text-indigo-400 border-indigo-400/20 bg-indigo-400/5", desc: "Treatment, drug, test, or procedure" },
    { key: "comparison", label: "Comparison", icon: Layers, color: "text-amber-400 border-amber-400/20 bg-amber-400/5", desc: "Placebo, alternate therapy, or gold standard" },
    { key: "outcome", label: "Outcome", icon: TrendingDown, color: "text-emerald-400 border-emerald-400/20 bg-emerald-400/5", desc: "Clinical endpoints, mortality, quality of life" },
  ]

  const [activeCategory, setActiveCategory] = useState<keyof PICOData | null>(null)
  const [inputValue, setInputValue] = useState("")

  const handleAdd = (category: keyof PICOData) => {
    if (inputValue.trim()) {
      onAdd(category, inputValue.trim())
      setInputValue("")
      setActiveCategory(null)
    }
  }

  const handleCategoryClick = (category: keyof PICOData) => {
    setActiveCategory(activeCategory === category ? null : category)
    setInputValue("")
  }

  const handleKeyDown = (e: React.KeyboardEvent, category: keyof PICOData) => {
    if (e.key === "Enter") {
        handleAdd(category)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Database className="w-5 h-5" />
            </div>
            <div>
                 <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-white">Discovery Mission</h2>
                 <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase">PICO GUIDED DISCOVERY</p>
            </div>
        </div>
        
        <Button 
            onClick={onSearch}
            disabled={isSearching || Object.values(data).every(cat => cat.length === 0)}
            className="h-10 px-8 rounded-2xl bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 text-white font-bold uppercase tracking-widest text-xs gap-3 group transition-all duration-300 disabled:opacity-30"
        >
            {isSearching ? (
                <>Launching Agent <Zap className="w-4 h-4 animate-pulse fill-white" /></>
            ) : (
                <>Deploy Agent <Search className="w-4 h-4 group-hover:scale-110 transition-transform" /></>
            )}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div key={cat.key} className="space-y-4">
             <div 
                className={cn(
                    "group relative overflow-hidden rounded-2xl border transition-all duration-300 backdrop-blur-3xl p-6 min-h-[160px] cursor-pointer",
                    activeCategory === cat.key ? "bg-slate-800/80 border-indigo-500 shadow-2xl ring-1 ring-indigo-500/50" : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60"
                )}
                onClick={() => handleCategoryClick(cat.key)}
             >
                <div className="flex items-center justify-between mb-4">
                    <cat.icon className={cn("w-5 h-5", cat.color.split(' ')[0])} />
                    <Badge variant="outline" className={cn("h-5 px-2 text-[10px] font-bold uppercase tracking-widest rounded-md", cat.color)}>
                        {cat.label}
                    </Badge>
                </div>
                
                <div className="flex flex-wrap gap-1.5 min-h-[40px] mb-2 content-start">
                    {data[cat.key].map((item) => (
                        <motion.button
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            key={item}
                            onClick={(e) => {
                                e.stopPropagation()
                                onRemove(cat.key, item)
                            }}
                            className="group/chip flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800/80 border border-slate-700/50 rounded-xl text-xs text-slate-300 hover:border-indigo-500/50 hover:text-white transition-all shadow-lg backdrop-blur-md"
                        >
                            {item}
                            <X className="w-3 h-3 text-slate-500 group-hover/chip:text-rose-400 group-hover/chip:rotate-90 transition-transform" />
                        </motion.button>
                    ))}
                    {data[cat.key].length === 0 && (
                        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest py-2">Undefined</p>
                    )}
                </div>
                
                <div className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-xl mt-2 transition-all duration-300",
                    activeCategory === cat.key ? "opacity-100" : "opacity-30 group-hover:opacity-100"
                )}>
                    <Plus className={cn("w-4 h-4", cat.color.split(' ')[0])} />
                </div>
             </div>

             {activeCategory === cat.key && (
                 <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative group/input"
                 >
                    <div className="absolute inset-0 bg-indigo-500/10 blur-[10px] opacity-0 group-focus-within/input:opacity-100 transition-opacity" />
                    <Input 
                        autoFocus
                        placeholder={`Enter ${cat.label}...`}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onBlur={() => {
                            if (!inputValue) setActiveCategory(null)
                        }}
                        onKeyDown={(e) => handleKeyDown(e, cat.key)}
                        className="relative h-11 bg-slate-900 border-slate-700 text-indigo-400 placeholder:text-slate-700 font-bold focus:border-indigo-500/50 focus:ring-0 rounded-2xl shadow-2xl"
                    />
                    <div className="mt-2 px-2 flex items-center gap-2">
                         <Sparkles className="w-3 h-3 text-indigo-500" />
                         <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{cat.desc}</span>
                    </div>
                 </motion.div>
             )}
          </div>
        ))}
      </div>
    </div>
  )
}
