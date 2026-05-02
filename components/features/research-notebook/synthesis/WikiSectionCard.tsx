"use client"

import { Children, isValidElement, type ReactNode, useCallback, useMemo, useState } from "react"
import type { FindingCard, WikiSection } from "@helix/core-domain"
import { AnimatePresence, motion } from "framer-motion"
import {
  Clock,
  Copy,
  Edit3,
  FileText,
  Link2,
  Sparkles,
  Trash2,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import { formatDistanceToNow } from "date-fns"

import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Mermaid } from "@/components/atomic/mermaid"
import { formatBibTeX } from "@/lib/actions/research/bibtex-formatter"
import { parseCitationMarkers } from "@/lib/actions/research/citation-parser"
import { useReferencePanelStore } from "@/lib/stores/reference-panel-store"

import { CitationBadge } from "./CitationBadge"
import { VerificationBadge } from "./VerificationBadge"

interface WikiSectionCardProps {
  section: WikiSection
  findings?: FindingCard[]
  onEdit?: (section: WikiSection) => void
  onDelete?: (sectionId: string) => void
}

function childrenToPlainText(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child)
      }

      if (isValidElement(child)) {
        return childrenToPlainText((child.props as { children?: ReactNode }).children)
      }

      return ""
    })
    .join("")
}

export function WikiSectionCard({ section, findings = [], onEdit, onDelete }: WikiSectionCardProps) {
  const [showReasoning, setShowReasoning] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const { openPanel, addFinding, setError, setLoading } = useReferencePanelStore()

  const findingMap = useMemo(
    () => new Map(findings.map((finding) => [finding.id, finding])),
    [findings],
  )

  const latestVerificationReasoning = section.verificationHistory?.length
    ? section.verificationHistory[section.verificationHistory.length - 1]?.reasoning
    : undefined

  const handleCitationOpen = useCallback(
    (findingId: string) => {
      openPanel()
      setLoading(true)
      setError(null)

      try {
        const finding = findingMap.get(findingId)
        if (!finding) {
          setError(`Finding ${findingId} is not available in the notebook cache.`)
          return
        }

        addFinding(finding)
      } catch (error) {
        console.error("Failed to load citation:", error)
        setError(error instanceof Error ? error.message : "Failed to load citation")
      } finally {
        setLoading(false)
      }
    },
    [addFinding, findingMap, openPanel, setError, setLoading],
  )

  const exportBibTeX = useCallback(async () => {
    try {
      const citedFindings = (section.sourceIds || [])
        .map((id) => findingMap.get(id))
        .filter((finding): finding is FindingCard => Boolean(finding))

      if (citedFindings.length === 0) {
        return
      }

      const bibEntries = citedFindings.map((finding) => formatBibTeX(finding)).join("\n\n")
      await navigator.clipboard.writeText(bibEntries)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 2000)
    } catch (error) {
      console.error("Failed to export BibTeX:", error)
    }
  }, [findingMap, section.sourceIds])

  const markdownComponents = useMemo(
    () => ({
      p({ children }: { children?: ReactNode }) {
        const paragraphText = childrenToPlainText(children)
        if (!paragraphText.includes("[ID:")) {
          return <p>{children}</p>
        }

        try {
          const citations = parseCitationMarkers(paragraphText)
          if (citations.length === 0) {
            return <p>{children}</p>
          }

          const parts: ReactNode[] = []
          let lastIndex = 0

          citations.forEach((citation, index) => {
            const before = paragraphText.slice(lastIndex, citation.position)
            if (before) {
              parts.push(before)
            }

            parts.push(
              <CitationBadge
                key={`${citation.id}-${index}`}
                id={citation.id}
                onOpen={handleCitationOpen}
                className="mx-0.5 inline-flex align-middle"
              />,
            )

            lastIndex = citation.position + citation.originalMarker.length
          })

          const after = paragraphText.slice(lastIndex)
          if (after) {
            parts.push(after)
          }

          return <p className="flex flex-wrap items-baseline gap-1 leading-relaxed">{parts}</p>
        } catch (error) {
          console.error("Failed to parse citations:", error)
          return <p>{children}</p>
        }
      },
      code({ inline, className, children, ...props }: any) {
        const match = /language-mermaid/.exec(className || "")
        const chartContent = String(children).replace(/\n$/, "")

        if (!inline && match) {
          return <Mermaid chart={chartContent} />
        }

        return (
          <code className={className} {...props}>
            {children}
          </code>
        )
      },
    }),
    [handleCitationOpen],
  )

  return (
    <motion.div
      data-testid="wiki-section-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative rounded-lg border border-border/40 bg-card/40 p-10 shadow-premium backdrop-blur-sm transition-all duration-500 hover:border-primary/30 hover:shadow-premium-xl"
    >
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
            {section.agentId ? <Sparkles className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 data-testid="wiki-section-title" className="font-fira text-2xl font-black tracking-tighter text-foreground">
                {section.title}
              </h3>
              {section.agentId ? (
                <Badge variant="outline" className="h-4 border-primary/20 bg-primary/5 px-2 py-0 font-fira text-[10px] font-black uppercase tracking-widest text-primary">
                  {section.agentId.replace("_", " ")}
                </Badge>
              ) : null}
              {section.verificationStatus ? (
                <VerificationBadge
                  status={section.verificationStatus}
                  reasoning={latestVerificationReasoning}
                />
              ) : null}
            </div>
            <div className="mt-2 flex items-center gap-5 font-fira text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
              <span className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                {formatDistanceToNow(new Date(section.updatedAt))} ago
              </span>
              <span className="flex items-center gap-2">
                <Link2 className="w-3.5 h-3.5" />
                {section.sourceIds?.length || 0} Discovery Nodes
              </span>
              {section.sectionType ? (
                <Badge variant="outline" className="h-4 border-border/40 px-2 py-0 text-[9px]">
                  {section.sectionType}
                </Badge>
              ) : null}
              {section.confidenceScore !== undefined ? (
                <div className="flex items-center gap-2">
                  <div className="h-1 w-16 overflow-hidden rounded-full bg-muted/20">
                    <div
                      className={
                        section.confidenceScore > 80
                          ? "h-full bg-emerald-500 transition-all"
                          : section.confidenceScore > 50
                            ? "h-full bg-amber-500 transition-all"
                            : "h-full bg-rose-500 transition-all"
                      }
                      style={{ width: `${section.confidenceScore}%` }}
                    />
                  </div>
                  <span
                    className={
                      section.confidenceScore > 80
                        ? "text-emerald-500/60"
                        : section.confidenceScore > 50
                          ? "text-amber-500/60"
                          : "text-rose-500/60"
                    }
                  >
                    {section.confidenceScore}% CONFIDENCE
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            onClick={exportBibTeX}
            disabled={!section.sourceIds?.length}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-primary/5 hover:text-primary"
            title={isCopied ? "Copied!" : "Export BibTeX"}
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit?.(section)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-primary/5 hover:text-primary"
          >
            <Edit3 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete?.(section.id)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-destructive/5 hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          {section.reasoning ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowReasoning(!showReasoning)}
              className={`h-8 w-8 rounded-lg transition-all ${showReasoning ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-primary/5 hover:text-primary"}`}
            >
              <Sparkles className="w-4 h-4" />
            </Button>
          ) : null}
        </div>
      </div>

      <AnimatePresence>
        {showReasoning && section.reasoning ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden rounded-lg border border-primary/10 bg-primary/5 p-6"
          >
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="font-fira text-[10px] font-black uppercase tracking-widest text-primary">
                Agent Synthesis Reasoning
              </span>
            </div>
            <p className="text-[11px] font-medium italic leading-relaxed text-primary/80">
              &quot;{section.reasoning}&quot;
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="prose prose-sm max-w-none prose-headings:font-fira prose-headings:font-black prose-headings:tracking-tighter prose-headings:text-foreground/90 prose-p:font-medium prose-p:leading-relaxed prose-p:text-foreground/80 prose-strong:text-foreground/95 prose-li:text-foreground/80 prose-code:rounded-lg prose-code:bg-primary/5 prose-code:px-2 prose-code:py-0.5 prose-code:text-primary prose-pre:rounded-lg prose-pre:border prose-pre:border-border/20 prose-pre:bg-muted/20 dark:prose-invert">
        <ReactMarkdown components={markdownComponents}>{section.content}</ReactMarkdown>
      </div>

      {section.uncertaintyNotes ? (
        <div className="mt-6 rounded-lg border border-amber-500/10 bg-amber-500/5 p-4">
          <div className="mb-2 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-500/60" />
            <span className="font-fira text-[9px] font-black uppercase tracking-widest text-amber-500/60">
              Uncertainty & Gaps
            </span>
          </div>
          <p className="text-xs font-medium italic text-amber-900/60 dark:text-amber-200/40">
            {section.uncertaintyNotes}
          </p>
        </div>
      ) : null}

      {section.sourceIds && section.sourceIds.length > 0 ? (
        <div className="mt-10 flex flex-wrap gap-2.5 border-t border-border/40 pt-8">
          {section.sourceIds.map((sourceId) => (
            <CitationBadge
              key={sourceId}
              id={sourceId}
              onOpen={handleCitationOpen}
              className="px-2 py-1"
            />
          ))}
        </div>
      ) : null}
    </motion.div>
  )
}
