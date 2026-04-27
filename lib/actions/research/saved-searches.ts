'use server'

import { db } from '@/lib/db'
import { SavedSearch, TrialFilters } from '@/types/research'
import { v4 as uuidv4 } from 'uuid'


/**
 * Save a search with filters to the database
 */
export async function saveSearch(
  name: string,
  filters: TrialFilters,
  source: 'pubmed' | 'clinical-trials' | 'cochrane',
  description?: string,
  resultCount?: number
): Promise<SavedSearch> {
  const id = uuidv4()
  const now = new Date()

  const search: SavedSearch = {
    id,
    name,
    description,
    source,
    filters,
    resultCount,
    createdAt: now,
    updatedAt: now,
  }

  try {
    const serializedFilters = JSON.stringify(filters)

    await db.execute(
      `INSERT INTO saved_searches (id, name, description, source, filters, result_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, description || null, source, serializedFilters, resultCount || null, now.toISOString(), now.toISOString()]
    )


    return search
  } catch (error) {
    console.error('Error saving search:', error)
    throw error
  }
}

/**
 * List all saved searches for a specific source
 */
export async function listSavedSearches(
  source: 'pubmed' | 'clinical-trials' | 'cochrane'
): Promise<SavedSearch[]> {
  try {
    const results = await db.query(
      `SELECT id, name, description, source, filters, result_count, created_at, updated_at
       FROM saved_searches
       WHERE source = ?
       ORDER BY updated_at DESC`,
      [source]
    )

    return results.map((row: any) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      source: row.source,
      filters: JSON.parse(row.filters),
      resultCount: row.result_count,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }))

  } catch (error) {
    console.error('Error listing saved searches:', error)
    return []
  }
}

/**
 * Delete a saved search by ID
 */
export async function deleteSavedSearch(id: string): Promise<void> {
  try {
    await db.execute(
      `DELETE FROM saved_searches WHERE id = ?`,
      [id]
    )
  } catch (error) {
    console.error('Error deleting saved search:', error)
    throw error
  }
}

/**
 * Update a saved search name
 */
export async function updateSavedSearch(id: string, name: string): Promise<void> {
  try {
    const now = new Date()
    await db.execute(
      `UPDATE saved_searches SET name = ?, updated_at = ? WHERE id = ?`,
      [name, now.toISOString(), id]
    )

  } catch (error) {
    console.error('Error updating saved search:', error)
    throw error
  }
}

/**
 * Apply a saved search by retrieving its filters
 */
export async function applySavedSearch(id: string): Promise<TrialFilters> {
  try {
    const results = await db.query(
      `SELECT filters FROM saved_searches WHERE id = ?`,
      [id]
    )

    if (results.length === 0) {
      throw new Error('Saved search not found')
    }

    return JSON.parse(results[0].filters as string)
  } catch (error) {
    console.error('Error applying saved search:', error)
    throw error
  }
}
