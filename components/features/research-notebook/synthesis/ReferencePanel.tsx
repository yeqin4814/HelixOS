"use client"

import { AnimatePresence, motion } from "framer-motion"
import { AlertCircle, ChevronLeft, Loader2, X } from "lucide-react"

import { Button } from "@/components/atomic/button"
import { useReferencePanelStore } from "@/lib/stores/reference-panel-store"

export function ReferencePanel() {
  const { isOpen, findings, isLoading, error, closePanel, removeFinding } = useReferencePanelStore()

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          data-testid="reference-panel"
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 20 }}
          className="fixed right-0 top-0 z-40 flex h-screen w-80 flex-col border-l border-border/40 bg-background shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-border/20 p-4">
            <h3 className="text-sm font-black uppercase tracking-widest font-fira">
              Reference Panel
            </h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={closePanel}
              className="h-8 w-8"
              title="Close reference panel"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : null}

            {error ? (
              <div className="flex gap-2 p-4">
                <AlertCircle className="mt-0.5 w-4 h-4 flex-shrink-0 text-destructive" />
                <p className="text-xs text-destructive">{error}</p>
              </div>
            ) : null}

            {!isLoading && !error && findings.length === 0 ? (
              <div className="p-4 text-center text-xs text-muted-foreground">
                Click citations [ID: xxx] to add findings to this panel
              </div>
            ) : null}

            <div className="divide-y divide-border/20">
              {findings.map((finding) => (
                <motion.div
                  data-testid="reference-panel-finding"
                  key={finding.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="group p-4 transition-colors hover:bg-primary/5"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h4 className="flex-1 text-xs font-bold leading-tight">
                      {finding.title}
                    </h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFinding(finding.id)}
                      className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                      title={`Remove ${finding.title}`}
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="line-clamp-3 text-xs text-muted-foreground">
                    {finding.findings}
                  </p>
                  {finding.source ? (
                    <p className="mt-1 text-[10px] text-muted-foreground/60">
                      Source: {finding.source}
                    </p>
                  ) : null}
                  {finding.year ? (
                    <p className="text-[10px] text-muted-foreground/60">{finding.year}</p>
                  ) : null}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
