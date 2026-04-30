"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileUp, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  X,
  FileType
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { ingestFileAction } from "@/lib/actions/research/ingestion-actions"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

interface FileIngestionZoneProps {
  notebookId: string
  onComplete?: () => void
}

export function FileIngestionZone({ notebookId, onComplete }: FileIngestionZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const feedback = useFeedback()

  const handleFile = async (file: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]

    if (!validTypes.includes(file.type) && !file.name.endsWith('.docx') && !file.name.endsWith('.pdf')) {
      feedback.setError("Unsupported file format. Please use PDF or DOCX.")
      return
    }

    setIsProcessing(true)
    setProgress(10)

    try {
      // Read file as Base64
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1]
        setProgress(40)
        
        try {
          const response = await ingestFileAction(notebookId, file.name, base64)
          setProgress(90)
          
          if (response.success) {
            feedback.setSuccess(`Successfully ingested ${file.name}`)
            setProgress(100)
            setTimeout(() => {
              setIsProcessing(false)
              setProgress(0)
              onComplete?.()
            }, 1000)
          } else {
            feedback.setError(response.error || "Failed to process document")
            setIsProcessing(false)
            setProgress(0)
          }
        } catch (err) {
          feedback.setError("Server error during ingestion")
          setIsProcessing(false)
          setProgress(0)
        }
      }
      reader.readAsDataURL(file)
    } catch (err) {
      feedback.setError("Failed to read local file")
      setIsProcessing(false)
      setProgress(0)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div className="space-y-1">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
            <FileUp className="w-4 h-4 text-success" /> Evidence Ingestion
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground/40">
            Local PDF & DOCX Synthesis
          </p>
        </div>
        <Badge variant="outline" className="bg-success/5 border-success/20 text-emerald-600 text-[9px] font-black uppercase tracking-widest px-3">
          Native Extraction
        </Badge>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-[2rem] p-8 transition-all duration-300 overflow-hidden",
          isDragging ? "border-success/50 bg-success/5" : "border-border bg-slate-50 dark:bg-slate-900/50 hover:border-success/30 hover:bg-success/3 shadow-sm",
          isProcessing && "pointer-events-none opacity-80"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="hidden" 
          accept=".pdf,.docx,.txt"
        />

        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className={cn(
            "w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-500",
            isProcessing ? "bg-success/10 scale-90" : "bg-muted group-hover:bg-success/10 group-hover:scale-110 group-hover:rotate-3 shadow-lg"
          )}>
            {isProcessing ? (
              <Loader2 className="w-8 h-8 text-success animate-spin" />
            ) : (
              <FileType className="w-8 h-8 text-muted-foreground group-hover:text-success transition-colors" />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-wider text-foreground group-hover:text-success transition-colors">
              {isProcessing ? "Extracting Clinical Intelligence..." : "Drop Clinical Document"}
            </p>
            <p className="text-[10px] font-medium text-muted-foreground max-w-[200px] mx-auto">
              Supports .pdf and .docx protocols up to 50MB. Helix will auto-map entities.
            </p>
          </div>

          {isProcessing && (
            <div className="w-full max-w-[240px] space-y-2">
              <Progress value={progress} className="h-1 bg-success/10" indicatorClassName="bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <p className="text-[9px] font-black uppercase tracking-widest text-success/60 animate-pulse">
                Running MarkItDown Engine...
              </p>
            </div>
          )}
        </div>

        {/* Decorative elements */}
        <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-30 transition-opacity">
          <FileText className="w-12 h-12 rotate-12" />
        </div>
      </div>
      
      <InlineStatus feedback={feedback.feedback} />
      <div className="flex items-center gap-2 px-1">
          <CheckCircle2 className="w-3 h-3 text-muted-foreground/30" />
          <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground/40">Offline Sandbox Enabled: No data leaves your node.</span>
      </div>
    </div>
  )
}
