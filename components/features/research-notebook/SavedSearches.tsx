'use client'

import { useEffect, useState } from 'react'
import { SavedSearch } from '@/types/research'
import { listSavedSearches, deleteSavedSearch } from '@/lib/actions/research/saved-searches'

interface SavedSearchesProps {
  source: 'pubmed' | 'clinical-trials' | 'cochrane'
  onSelectSearch: (search: SavedSearch) => void
}

export function SavedSearches({ source, onSelectSearch }: SavedSearchesProps) {
  const [searches, setSearches] = useState<SavedSearch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadSearches = async () => {
      try {
        setLoading(true)
        setError(null)
        const saved = await listSavedSearches(source)
        setSearches(saved)
      } catch (err) {
        console.error('Error loading saved searches:', err)
        setError('Failed to load saved searches')
      } finally {
        setLoading(false)
      }
    }

    loadSearches()
  }, [source])

  const handleDelete = async (id: string) => {
    try {
      await deleteSavedSearch(id)
      setSearches(searches.filter((s) => s.id !== id))
    } catch (err) {
      console.error('Error deleting saved search:', err)
      setError('Failed to delete saved search')
    }
  }

  if (loading) {
    return (
      <div className="p-4 border border-gray-200 rounded-lg">
        <h3 className="font-medium mb-3">Saved Searches</h3>
        <div className="text-gray-500 text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-4 border border-gray-200 rounded-lg bg-white">
      <h3 className="font-medium mb-3 text-sm">Saved Searches</h3>
      {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
      {searches.length === 0 ? (
        <p className="text-gray-500 text-sm">No saved searches yet</p>
      ) : (
        <ul className="space-y-2">
          {searches.map((search) => (
            <li
              key={search.id}
              className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
            >
              <button
                onClick={() => onSelectSearch(search)}
                className="text-left flex-1 cursor-pointer"
              >
                <div className="font-medium text-sm">{search.name}</div>
                {search.description && (
                  <div className="text-xs text-gray-500">{search.description}</div>
                )}
                {search.resultCount !== undefined && (
                  <div className="text-xs text-gray-500">{search.resultCount} results</div>
                )}
              </button>
              <button
                onClick={() => handleDelete(search.id)}
                className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs font-medium ml-2"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
