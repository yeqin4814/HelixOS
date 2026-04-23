"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { DiscoverySearchResults } from "@/types/research"
import { PubMedCard } from "./discovery-cards/PubMedCard"
import { ClinicalTrialsCard } from "./discovery-cards/ClinicalTrialsCard"
import { CochraneCard } from "./discovery-cards/CochraneCard"

interface SourceSpecificDiscoveryGridProps {
  results: DiscoverySearchResults
  onAddToNotebook: (documentId: string, source: string, notebookId?: string) => void
  onPromote?: (documentId: string, source: string) => void
  vault?: 'personal' | 'foundry'
  isSearching?: boolean
  compactView?: boolean
}

export function SourceSpecificDiscoveryGrid({
  results,
  onAddToNotebook,
  onPromote,
  vault = 'personal',
  isSearching = false,
  compactView = false,
}: SourceSpecificDiscoveryGridProps) {
  const totalResults = results.pubmed.length + results.clinicalTrials.length + results.cochrane.length

  if (isSearching && totalResults === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-600">Searching across sources...</p>
        </div>
      </div>
    )
  }

  if (totalResults === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-gray-600 text-lg">No results found</p>
          <p className="text-gray-500 text-sm">Try adjusting your search criteria</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* PubMed Results */}
      {results.pubmed.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            PubMed Articles ({results.pubmed.length})
          </h2>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              "grid gap-6",
              compactView
                ? "grid-cols-1"
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            )}
          >
            {results.pubmed.map((result) => (
              <PubMedCard
                key={result.pmid}
                result={result}
                vault={vault}
                onAddToNotebook={(docId, notebookId) =>
                  onAddToNotebook(docId, "pubmed", notebookId)
                }
                onPromote={(docId) => onPromote?.(docId, "pubmed")}
              />
            ))}
          </motion.div>
        </div>
      )}

      {/* Clinical Trials Results */}
      {results.clinicalTrials.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Clinical Trials ({results.clinicalTrials.length})
          </h2>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              "grid gap-6",
              compactView
                ? "grid-cols-1"
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            )}
          >
            {results.clinicalTrials.map((result) => (
              <ClinicalTrialsCard
                key={result.nctId}
                result={result}
                vault={vault}
                onAddToNotebook={(docId, notebookId) =>
                  onAddToNotebook(docId, "clinical-trials", notebookId)
                }
                onPromote={(docId) => onPromote?.(docId, "clinical-trials")}
              />
            ))}
          </motion.div>
        </div>
      )}

      {/* Cochrane Results */}
      {results.cochrane.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Cochrane Reviews ({results.cochrane.length})
          </h2>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              "grid gap-6",
              compactView
                ? "grid-cols-1"
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            )}
          >
            {results.cochrane.map((result) => (
              <CochraneCard
                key={result.cochID}
                result={result}
                vault={vault}
                onAddToNotebook={(docId, notebookId) =>
                  onAddToNotebook(docId, "cochrane", notebookId)
                }
                onPromote={(docId) => onPromote?.(docId, "cochrane")}
              />
            ))}
          </motion.div>
        </div>
      )}
    </div>
  )
}
