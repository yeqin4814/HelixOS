"use client"

import { ShieldCheck, X } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/atomic/dialog"
import { TemplateGallery } from "@/components/features/evidence-center/study-templates"

interface StudyTemplatesModalProps {
  isOpen: boolean
  onClose: () => void
}

export function StudyTemplatesModal({ isOpen, onClose }: StudyTemplatesModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl w-[94vw] h-[84vh] p-0 overflow-hidden border-border/40 bg-background/95 backdrop-blur-3xl [&>button:last-child]:hidden">
        <DialogTitle className="sr-only">Study Templates</DialogTitle>
        <DialogDescription className="sr-only">
          Browse the shared Toolkit Statistical Analysis Plan and publication templates.
        </DialogDescription>

        <div className="flex h-full overflow-hidden rounded-lg border border-border/60 bg-background dark:bg-[#0B0E14]">
          <main className="flex-1 overflow-y-auto bg-background">
            <div className="mx-auto flex max-w-5xl flex-col gap-6 px-8 py-8 md:px-10 md:py-10">
              <header className="space-y-4 border-b border-border/50 pb-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Toolkit Templates</div>
                    <h2 className="text-3xl font-black tracking-[-0.05em] text-foreground">Study Templates</h2>
                  </div>
                  <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close Study Templates" className="h-8 w-8 rounded-full shrink-0">
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-3 rounded-[22px] border border-border/60 bg-muted/20 p-4 dark:bg-white/[0.03]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground">Shared library</div>
                      <div className="text-[11px] text-muted-foreground">Includes ICH E9 Compliant SAP, TTE, DARWIN EU, NEJM, and AMCP dossier templates.</div>
                    </div>
                  </div>
                </div>
              </header>

              <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 italic">Standardized SAPs</h3>
                <TemplateGallery type="sap" onSelect={() => {}} />
              </section>

              <section className="space-y-4 border-t border-border/50 pt-6">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 italic">Publication Frameworks</h3>
                <TemplateGallery type="publication" onSelect={() => {}} />
              </section>
            </div>
          </main>
        </div>
      </DialogContent>
    </Dialog>
  )
}
