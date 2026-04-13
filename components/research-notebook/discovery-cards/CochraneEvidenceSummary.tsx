"use client"

import React, { useState } from "react"
import { CochraneResult } from "@/types/research"
import { Copy } from "lucide-react"

interface CochraneEvidenceSummaryProps {
  result: CochraneResult
  onExport: (result: CochraneResult, format: 'markdown' | 'plaintext' | 'pdf') => void | Promise<void>
}

export function CochraneEvidenceSummary({
  result,
  onExport,
}: CochraneEvidenceSummaryProps) {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const summary = result.evidenceSummary
  
  if (!summary) {
    return (
      <div className="text-gray-500 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        No evidence summary available
      </div>
    )
  }

  const getGradeColor = (rating?: string) => {
    switch (rating) {
      case 'High':
        return 'bg-green-100 text-green-700'
      case 'Moderate':
        return 'bg-yellow-100 text-yellow-700'
      case 'Low':
        return 'bg-orange-100 text-orange-700'
      case 'Very Low':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const handleCopyToClipboard = async (format: 'markdown' | 'plaintext' | 'pdf') => {
    try {
      // For now, just show which format was copied
      // In a real app, we'd generate the content and copy it
      setCopiedFormat(format)
      setTimeout(() => setCopiedFormat(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleExport = async (format: 'markdown' | 'plaintext' | 'pdf') => {
    setIsExporting(true)
    try {
      await onExport(result, format)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      {/* GRADE Rating */}
      <div>
        <label className="font-medium text-gray-700 block mb-2">Evidence Quality (GRADE)</label>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold inline-block ${
          getGradeColor(summary.gradeRating)
        }`}>
          {summary.gradeRating || 'Not assessed'}
        </div>
      </div>

      {/* Main Findings */}
      <div>
        <label className="font-medium text-gray-700 block mb-2">Main Findings</label>
        <ul className="space-y-1">
          {summary.mainFindings.map((finding, i) => (
            <li key={i} className="flex gap-2 text-sm text-gray-700">
              <span className="text-blue-600 flex-shrink-0">•</span>
              <span>{finding}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Study Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white p-3 rounded border border-gray-200">
          <label className="text-xs text-gray-600 block mb-1">Number of Studies</label>
          <div className="text-lg font-semibold text-gray-900">{summary.numStudies}</div>
        </div>
        <div className="bg-white p-3 rounded border border-gray-200">
          <label className="text-xs text-gray-600 block mb-1">Participants</label>
          <div className="text-lg font-semibold text-gray-900">{summary.numParticipants || 'N/A'}</div>
        </div>
      </div>

      {/* Risk of Bias */}
      {summary.riskOfBias && (
        <div>
          <label className="font-medium text-gray-700 block mb-2">Risk of Bias</label>
          <div className="px-3 py-1 rounded text-sm bg-white border border-gray-200 inline-block text-gray-700">
            {summary.riskOfBias}
          </div>
        </div>
      )}

      {/* Conclusion */}
      <div>
        <label className="font-medium text-gray-700 block mb-2">Conclusion</label>
        <p className="text-sm text-gray-700 italic bg-white p-3 rounded border border-gray-200">
          {summary.conclusion}
        </p>
      </div>

      {/* Limitations */}
      {summary.limitations && summary.limitations.length > 0 && (
        <div>
          <label className="font-medium text-gray-700 block mb-2">Limitations</label>
          <ul className="space-y-1">
            {summary.limitations.map((limitation, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-gray-600 flex-shrink-0">•</span>
                <span>{limitation}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Export buttons */}
      <div className="flex flex-wrap gap-2 pt-4 border-t">
        <button
          onClick={() => handleCopyToClipboard('markdown')}
          disabled={isExporting}
          title="Copy markdown to clipboard"
          className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 transition-colors flex items-center gap-1"
        >
          <Copy className="w-3 h-3" />
          {copiedFormat === 'markdown' ? 'Copied!' : 'Copy Markdown'}
        </button>
        
        <button
          onClick={() => handleExport('markdown')}
          disabled={isExporting}
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isExporting ? 'Exporting...' : 'Export as Markdown'}
        </button>
        
        <button
          onClick={() => handleExport('plaintext')}
          disabled={isExporting}
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          Export as Text
        </button>
        
        <button
          onClick={() => handleExport('pdf')}
          disabled={isExporting}
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          Export as PDF
        </button>
      </div>
    </div>
  )
}
