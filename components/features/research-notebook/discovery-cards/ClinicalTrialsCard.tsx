"use client"

import React, { useState } from "react"
import { ClinicalTrialResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { cn } from "@/lib/utils"
import { ExternalLink } from "lucide-react"

interface ClinicalTrialsCardProps {
  result: ClinicalTrialResult
  onAddToNotebook: (documentId: string, notebook?: string) => void
}

const STATUS_COLORS: Record<string, string> = {
  "Recruiting": "bg-green-50 text-green-700",
  "Completed": "bg-gray-50 text-gray-700",
  "Withdrawn": "bg-red-50 text-red-700",
  "Terminated": "bg-red-50 text-red-700",
  "Active, not recruiting": "bg-yellow-50 text-yellow-700",
  "Not yet recruiting": "bg-blue-50 text-blue-700",
}

const PHASE_COLORS: Record<string, string> = {
  "Phase 1": "bg-gray-100 text-gray-700",
  "Phase 2": "bg-gray-200 text-gray-700",
  "Phase 3": "bg-gray-300 text-gray-700",
  "Phase 4": "bg-gray-400 text-gray-700",
  "Not Applicable": "bg-gray-50 text-gray-700",
}

export function ClinicalTrialsCard({ result, onAddToNotebook }: ClinicalTrialsCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)

  const statusColor = STATUS_COLORS[result.status] || "bg-gray-50 text-gray-700"
  const phaseColor = PHASE_COLORS[result.phase] || "bg-gray-50 text-gray-700"

  const handleAddClick = () => {
    setShowDropdown(true)
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.nctId, notebookId)
    setShowDropdown(false)
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
      {/* Title */}
      <h3 className="text-lg font-bold mb-3 text-gray-900">
        {result.title}
      </h3>

      {/* Status, Phase, and Study Type Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={cn(
          "inline-block px-2 py-1 rounded text-xs font-medium",
          statusColor
        )}>
          {result.status}
        </span>
        <span className={cn(
          "inline-block px-2 py-1 rounded text-xs font-medium",
          phaseColor
        )}>
          {result.phase}
        </span>
        <span className="inline-block px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs font-medium">
          {result.studyType}
        </span>
      </div>

      {/* Conditions */}
      <div className="mb-3">
        <p className="text-xs font-semibold text-gray-600 mb-1">Conditions:</p>
        <div className="flex flex-wrap gap-1">
          {result.conditions.map((condition, idx) => (
            <span key={idx} className="text-sm text-gray-700 bg-gray-50 px-2 py-1 rounded">
              {condition}
            </span>
          ))}
        </div>
      </div>

      {/* Interventions */}
      <div className="mb-3">
        <p className="text-xs font-semibold text-gray-600 mb-1">Interventions:</p>
        <div className="flex flex-wrap gap-1">
          {result.interventions.map((intervention, idx) => (
            <span key={idx} className="text-sm text-gray-700 bg-blue-50 px-2 py-1 rounded">
              {intervention}
            </span>
          ))}
        </div>
      </div>

      {/* Trial Details */}
      <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
        <div>
          <p className="text-xs font-semibold text-gray-600">Start Date:</p>
          <p className="text-gray-700">{result.startDate}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-600">Enrollment:</p>
          <p className="text-gray-700">{result.enrollmentCount} participants</p>
        </div>
      </div>

      {/* Locations */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-gray-600 mb-1">Locations:</p>
        <div className="flex flex-wrap gap-1">
          {result.locations.slice(0, 3).map((location, idx) => (
            <span key={idx} className="text-sm text-gray-700 bg-green-50 px-2 py-1 rounded">
              {location}
            </span>
          ))}
          {result.locations.length > 3 && (
            <span className="text-sm text-gray-700 bg-green-50 px-2 py-1 rounded">
              +{result.locations.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {showDropdown ? (
          <AddToNotebookDropdown
            documentId={result.nctId}
            source="clinical-trials"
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
              <span>View on ClinicalTrials.gov</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </>
        )}
      </div>
    </div>
  )
}
