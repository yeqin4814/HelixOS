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
      <div className="p-6 border border-border/50 rounded-2xl bg-muted/5">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-4 font-fira">Saved Repositories</h3>
        <div className="text-muted-foreground/40 text-[11px] font-medium italic">Syncing archival data...</div>
      </div>
    )
  }

  return (
    <div className="p-6 border border-border/60 rounded-2xl bg-card shadow-sm">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-4 font-fira">Saved Repositories</h3>
      {error && <div className="text-destructive text-[11px] font-bold mb-3 p-2 bg-destructive/10 rounded-lg">{error}</div>}
      {searches.length === 0 ? (
        <p className="text-muted-foreground/40 text-[11px] font-medium leading-relaxed italic">No historical searches found in this node.</p>
      ) : (
        <ul className="space-y-3">
          {searches.map((search) => (
            <li
              key={search.id}
              className="flex items-center justify-between p-3 bg-muted/20 border border-border/40 rounded-xl hover:bg-primary/5 hover:border-primary/20 transition-all group"
            >
              <button
                onClick={() => onSelectSearch(search)}
                className="text-left flex-1 cursor-pointer"
              >
                <div className="font-bold text-[13px] text-foreground group-hover:text-primary transition-colors">{search.name}</div>
                {search.description && (
                  <div className="text-[11px] text-muted-foreground/60 leading-tight mt-0.5">{search.description}</div>
                )}
                {search.resultCount !== undefined && (
                  <div className="text-[10px] uppercase font-black tracking-widest text-primary/40 mt-1 font-fira">{search.resultCount} Entires</div>
                )}
              </button>
              <button
                onClick={() => handleDelete(search.id)}
                className="px-2.5 py-1.5 text-destructive/60 hover:text-destructive hover:bg-destructive/10 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ml-3 font-fira"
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
