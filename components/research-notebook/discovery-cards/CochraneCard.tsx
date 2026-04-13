"use client"

import React, { useState } from "react"
import { CochraneResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { cn } from "@/lib/utils"
import { ExternalLink } from "lucide-react"

interface CochraneCardProps {
  result: CochraneResult
  onAddToNotebook: (documentId: string, notebook?: string) => void
}

const STUDY_TYPE_COLORS: Record<string, string> = {
  "Systematic Review": "bg-indigo-50 text-indigo-700",
  "Rapid Review": "bg-orange-50 text-orange-700",
  "Protocol": "bg-gray-50 text-gray-700",
  "Plain Language Summary": "bg-cyan-50 text-cyan-700",
}

export function CochraneCard({ result, onAddToNotebook }: CochraneCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)

  // Truncate abstract to 200 characters
  const truncatedAbstract = result.abstract.length > 200 
    ? result.abstract.substring(0, 200) 
    : result.abstract

  const hasMoreContent = result.abstract.length > 200
  
  const studyTypeColor = STUDY_TYPE_COLORS[result.studyType] || "bg-gray-50 text-gray-700"

  const handleAddClick = () => {
    setShowDropdown(true)
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.cochID, notebookId)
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

      {/* Study Type and Year */}
      <div className="flex items-center gap-2 mb-3">
        <span className={cn(
          "inline-block px-2 py-1 rounded text-xs font-medium",
          studyTypeColor
        )}>
          {result.studyType}
        </span>
        <span className="text-sm text-gray-700">
          {result.publicationYear}
        </span>
      </div>

      {/* Outcomes */}
      <div className="mb-3">
        <p className="text-xs font-semibold text-gray-600 mb-1">Outcomes:</p>
        <div className="flex flex-wrap gap-1">
          {result.outcomes.map((outcome, idx) => (
            <span key={idx} className="text-sm text-gray-700 bg-purple-50 px-2 py-1 rounded">
              {outcome}
            </span>
          ))}
        </div>
      </div>

      {/* DOI */}
      {result.doi && (
        <p className="text-xs text-gray-500 mb-3">
          DOI: <a href={`https://doi.org/${result.doi}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {result.doi}
          </a>
        </p>
      )}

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

      {/* Actions */}
      <div className="flex gap-2">
        {showDropdown ? (
          <AddToNotebookDropdown
            documentId={result.cochID}
            source="cochrane"
            onAdd={handleDropdownAdd}
          />
        ) : (
          <>
            <button
              onClick={handleAddClick}
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
            >
              Add to Notebook
            </button>
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 text-sm font-medium transition-colors flex items-center gap-1"
            >
              <span>View on Cochrane Library</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </>
        )}
      </div>
    </div>
  )
}
