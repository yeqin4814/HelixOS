"use client"

import React, { useState } from "react"
import { PubMedResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { cn } from "@/lib/utils"

interface PubMedCardProps {
  result: PubMedResult
  onAddToNotebook: (documentId: string, notebook?: string) => void
}

const EVIDENCE_LEVEL_COLORS: Record<string, string> = {
  "RCT": "bg-green-50 text-green-700",
  "meta-analysis": "bg-blue-50 text-blue-700",
  "observational": "bg-gray-50 text-gray-700",
  "systematic review": "bg-indigo-50 text-indigo-700",
}

export function PubMedCard({ result, onAddToNotebook }: PubMedCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  
  // Truncate abstract to 200 characters
  const truncatedAbstract = result.abstract.length > 200 
    ? result.abstract.substring(0, 200) 
    : result.abstract

  const hasMoreContent = result.abstract.length > 200
  
  const evidenceBgColor = EVIDENCE_LEVEL_COLORS[result.evidenceLevel] || "bg-gray-50 text-gray-700"

  const handleAddClick = () => {
    setShowDropdown(true)
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.pmid, notebookId)
    setShowDropdown(false)
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
      {/* Title */}
      <h3 className="text-lg font-bold mb-2 text-gray-900">
        {result.title}
      </h3>

      {/* Authors */}
      <p className="text-sm text-gray-600 mb-2">
        {result.authors.join(", ")}
      </p>

      {/* Journal and Year */}
      <div className="flex items-center gap-2 mb-3 text-sm text-gray-700">
        <span className="font-medium">{result.journal}</span>
        <span>•</span>
        <span>{result.publicationYear}</span>
      </div>

      {/* Evidence Level Badge */}
      <div className="mb-3">
        <span className={cn(
          "inline-block px-2 py-1 rounded text-xs font-medium",
          evidenceBgColor
        )}>
          {result.evidenceLevel}
        </span>
      </div>

      {/* Abstract */}
      <p className="text-sm text-gray-700 mb-4 leading-relaxed">
        {truncatedAbstract}
        {hasMoreContent && (
          <>
            {" "}
            <a href={result.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
              Read more
            </a>
          </>
        )}
      </p>

      {/* DOI if available */}
      {result.doi && (
        <p className="text-xs text-gray-500 mb-3">
          DOI: <a href={`https://doi.org/${result.doi}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {result.doi}
          </a>
        </p>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {showDropdown ? (
          <AddToNotebookDropdown
            documentId={result.pmid}
            source="pubmed"
            onAdd={handleDropdownAdd}
          />
        ) : (
          <button
            onClick={handleAddClick}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
          >
            Add to Notebook
          </button>
        )}
      </div>
    </div>
  )
}
