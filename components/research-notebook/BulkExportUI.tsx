"use client"

import React, { useState } from "react"
import { CochraneResult } from "@/types/research"
import { Loader } from "lucide-react"

interface BulkExportUIProps {
  results: CochraneResult[]
  onExport: (selectedIds: string[], format: 'markdown' | 'plaintext' | 'pdf') => void | Promise<void>
  showExportUI?: boolean
}

export function BulkExportUI({
  results,
  onExport,
  showExportUI = true,
}: BulkExportUIProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [format, setFormat] = useState<'markdown' | 'plaintext' | 'pdf'>('markdown')
  const [isExporting, setIsExporting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [exportMessage, setExportMessage] = useState<string | null>(null)

  if (!showExportUI || results.length === 0) {
    return null
  }

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(results.map((r) => r.cochID)))
    } else {
      setSelectedIds(new Set())
    }
  }

  const handleSelectResult = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedIds(newSelected)
  }

  const handleBulkExport = async () => {
    if (selectedIds.size === 0) return

    setIsExporting(true)
    setShowConfirm(false)

    try {
      await onExport(Array.from(selectedIds), format)
      setExportMessage(`Successfully exported ${selectedIds.size} result(s)`)
      setTimeout(() => setExportMessage(null), 3000)
      setSelectedIds(new Set())
    } catch (error) {
      console.error('Bulk export failed:', error)
      setExportMessage('Export failed. Please try again.')
      setTimeout(() => setExportMessage(null), 3000)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* Header with selection controls */}
      <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Select All Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="select-all"
              onChange={handleSelectAll}
              checked={selectedIds.size === results.length && results.length > 0}
              className="w-4 h-4 rounded border-gray-300"
            />
            <label htmlFor="select-all" className="text-sm font-medium">
              <span className="text-gray-700">
                {selectedIds.size} / {results.length} selected
              </span>
            </label>
          </div>

          {/* Format Selector and Export Button */}
          <div className="flex gap-2 items-center flex-wrap">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as any)}
              disabled={selectedIds.size === 0 || isExporting}
              className="px-3 py-1 border border-gray-300 rounded text-sm bg-white disabled:opacity-50"
            >
              <option value="markdown">Markdown</option>
              <option value="plaintext">PlainText</option>
              <option value="pdf">PDF</option>
            </select>

            {showConfirm ? (
              <div className="flex gap-2">
                <button
                  onClick={handleBulkExport}
                  disabled={selectedIds.size === 0 || isExporting}
                  className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors flex items-center gap-1"
                >
                  {isExporting && <Loader className="w-3 h-3 animate-spin" />}
                  {isExporting ? 'Exporting...' : 'Confirm'}
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  disabled={isExporting}
                  className="px-4 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirm(true)}
                disabled={selectedIds.size === 0 || isExporting}
                className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors"
              >
                Export Selected
              </button>
            )}
          </div>
        </div>

        {/* Confirmation message */}
        {showConfirm && selectedIds.size > 0 && (
          <div className="mt-3 p-3 bg-blue-100 border border-blue-300 rounded text-sm text-blue-800">
            Export {selectedIds.size} result(s) as {format}?
          </div>
        )}

        {/* Export feedback message */}
        {exportMessage && (
          <div className={`mt-3 p-3 rounded text-sm ${
            exportMessage.includes('Successfully')
              ? 'bg-green-100 border border-green-300 text-green-800'
              : 'bg-red-100 border border-red-300 text-red-800'
          }`}>
            {exportMessage}
          </div>
        )}
      </div>

      {/* Individual result checkboxes */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {results.map((result) => (
          <div
            key={result.cochID}
            className="p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id={`result-${result.cochID}`}
                checked={selectedIds.has(result.cochID)}
                onChange={(e) => handleSelectResult(result.cochID, e.target.checked)}
                disabled={isExporting}
                className="w-4 h-4 rounded border-gray-300 mt-0.5"
              />
              <label htmlFor={`result-${result.cochID}`} className="flex-1 cursor-pointer">
                <p className="font-medium text-gray-900 text-sm mb-1">{result.title}</p>
                <p className="text-xs text-gray-600">
                  {result.authors.slice(0, 2).join(', ')}
                  {result.authors.length > 2 ? ' et al.' : ''}
                </p>
                <p className="text-xs text-gray-500">{result.publicationYear}</p>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
