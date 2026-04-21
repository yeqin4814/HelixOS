'use client'

import { useState, useEffect } from 'react'
import { getMeshTerms } from '@/lib/actions/research/mesh-autocomplete'
import { MeshTerm } from '@/types/research'

export interface MeshTermSelectorProps {
  selectedTerms: MeshTerm[]
  onTermsChange: (terms: MeshTerm[]) => void
  logic?: 'AND' | 'OR'
  onLogicChange?: (logic: 'AND' | 'OR') => void
}

export function MeshTermSelector({
  selectedTerms,
  onTermsChange,
  logic = 'AND',
  onLogicChange,
}: MeshTermSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<MeshTerm[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Autocomplete on input change with debouncing
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([])
      return
    }

    const fetchSuggestions = async () => {
      setIsLoading(true)
      try {
        const terms = await getMeshTerms(searchQuery)
        // Filter out already selected terms
        setSuggestions(terms.filter(t => !selectedTerms.some(s => s.id === t.id)))
      } catch (error) {
        console.error('Error fetching MeSH suggestions:', error)
        setSuggestions([])
      } finally {
        setIsLoading(false)
      }
    }

    const timer = setTimeout(fetchSuggestions, 300)
    return () => clearTimeout(timer)
  }, [searchQuery, selectedTerms])

  const handleSelectTerm = (term: MeshTerm) => {
    onTermsChange([...selectedTerms, term])
    setSearchQuery('')
  }

  const handleRemoveTerm = (termId: string) => {
    onTermsChange(selectedTerms.filter(t => t.id !== termId))
  }

  return (
    <div className="space-y-3">
      {/* Search input */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search MeSH terms..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded"
        />
        {isLoading && (
          <div className="absolute right-3 top-2 animate-spin">
            <svg
              className="w-5 h-5 text-gray-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        )}

        {/* Suggestions dropdown */}
        {suggestions.length > 0 && (
          <ul className="absolute top-full left-0 right-0 mt-1 border border-gray-300 rounded bg-white shadow-lg z-50">
            {suggestions.map(term => (
              <li
                key={term.id}
                onClick={() => handleSelectTerm(term)}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
              >
                <div className="font-medium text-sm">{term.preferredLabel}</div>
                {term.scopeNote && (
                  <div className="text-xs text-gray-600 mt-1">{term.scopeNote}</div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Selected terms chips */}
      <div className="flex flex-wrap gap-2">
        {selectedTerms.map(term => (
          <div
            key={term.id}
            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full flex items-center gap-2"
          >
            <span className="text-sm">{term.preferredLabel}</span>
            <button
              onClick={() => handleRemoveTerm(term.id)}
              className="text-blue-700 hover:text-blue-900 font-bold"
              aria-label={`Remove ${term.preferredLabel}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Logic selector for multiple terms */}
      {selectedTerms.length > 1 && onLogicChange && (
        <div className="flex gap-2">
          <button
            onClick={() => onLogicChange('AND')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              logic === 'AND'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            AND
          </button>
          <button
            onClick={() => onLogicChange('OR')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              logic === 'OR'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            OR
          </button>
        </div>
      )}
    </div>
  )
}
