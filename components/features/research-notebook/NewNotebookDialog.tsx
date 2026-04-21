"use client"

import { useState } from "react"
import { Plus, Hash, TextQuote, Sparkles } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/atomic/dialog"
import { Input } from "@/components/atomic/input"
import { Textarea } from "@/components/atomic/textarea"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"

interface NewNotebookDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (name: string, description: string) => Promise<void>
}

export function NewNotebookDialog({ open, onOpenChange, onCreate }: NewNotebookDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    
    setIsCreating(true)
    try {
      await onCreate(name.trim(), description.trim())
      setName("")
      setDescription("")
      onOpenChange(false)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-border/80 bg-background/95 backdrop-blur-xl rounded-[3rem] p-10 overflow-hidden shadow-2xl">
        <DialogHeader className="space-y-6 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20">
              <Plus className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black tracking-tighter uppercase">Initialize Notebook</DialogTitle>
              <DialogDescription className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 leading-tight">
                Create a secure synthesis environment for research topics
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
             <div className="space-y-3">
                <div className="flex items-center gap-2 px-2">
                   <Hash className="w-3.5 h-3.5 text-primary/40" />
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Notebook Name</label>
                </div>
                <Input 
                   value={name}
                   onChange={(e) => setName(e.target.value)}
                   placeholder="E.g. Precision Oncology Hub"
                   className="h-14 rounded-2xl bg-muted/20 border-border/50 text-base font-bold px-6 focus-visible:ring-primary/20"
                />
             </div>
             <div className="space-y-3">
                <div className="flex items-center gap-2 px-2">
                   <TextQuote className="w-3.5 h-3.5 text-primary/40" />
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Synthesis Brief</label>
                </div>
                <Textarea 
                   value={description}
                   onChange={(e) => setDescription(e.target.value)}
                   placeholder="Describe the research objective..."
                   className="min-h-[120px] rounded-2xl bg-muted/20 border-border/50 text-sm font-medium px-6 py-4 focus-visible:ring-primary/20 leading-relaxed"
                />
             </div>
          </div>

          <div className="flex items-center gap-3 bg-primary/5 border border-primary/10 rounded-2xl p-4">
             <div className="p-2 rounded-xl bg-primary/10">
                <Sparkles className="w-3 h-3 text-primary" />
             </div>
             <p className="text-[9px] font-black uppercase tracking-widest text-primary/80">Agentic orchestration and persistence ready</p>
          </div>

          <DialogFooter className="pt-6 border-t border-border/50">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => onOpenChange(false)}
              className="h-12 rounded-2xl px-10 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!name.trim() || isCreating}
              className="h-12 rounded-2xl px-12 bg-primary text-white text-[10px] font-black uppercase tracking-widest shadow-premium active:scale-95 transition-all"
            >
              {isCreating ? "Initializing..." : "Start Research"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
