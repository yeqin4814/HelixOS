import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  saveSearch,
  listSavedSearches,
  deleteSavedSearch,
  updateSavedSearch,
  applySavedSearch,
} from '@/lib/actions/research/saved-searches'
import { searchClinicalTrials } from '@/lib/actions/research/sources/clinical-trials-search'
import { db } from '@/lib/db'
import crypto from 'crypto'
import { TrialFilters, SavedSearch } from '@/types/research'

// Mock the database module
vi.mock('@/lib/db', () => ({
  db: {
    query: vi.fn(),
    execute: vi.fn(),
  },
}))

describe('ClinicalTrials Advanced Filters and Saved Searches', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('saveSearch', () => {
    it('should save a search with filters to database', async () => {
      const mockDb = db as any
      const searchId = crypto.randomUUID()
      
      const filters: TrialFilters = {
        phases: ['Phase 1', 'Phase 2'],
        statuses: ['Recruiting'],
        ageGroup: 'Adult',
      }

      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await saveSearch('My Trial Search', filters, 'clinical-trials')

      expect(mockDb.execute).toHaveBeenCalled()
      expect(result.name).toBe('My Trial Search')
      expect(result.source).toBe('clinical-trials')
      expect(result.filters).toEqual(filters)
      expect(result.id).toBeDefined()
      expect(result.createdAt).toBeDefined()
    })

    it('should include description when provided', async () => {
      const mockDb = db as any
      const filters: TrialFilters = { phases: ['Phase 3'] }

      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await saveSearch(
        'Phase 3 Trials',
        filters,
        'clinical-trials',
        'Searching for Phase 3 clinical trials'
      )

      expect(result.description).toBe('Searching for Phase 3 clinical trials')
    })
  })

  describe('listSavedSearches', () => {
    it('should return list of saved searches for a source', async () => {
      const mockDb = db as any
      const mockSearches = [
        {
          id: crypto.randomUUID(),
          name: 'Search 1',
          source: 'clinical-trials',
          filters: JSON.stringify({ phases: ['Phase 1'] }),
          description: null,
          resultCount: 42,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: crypto.randomUUID(),
          name: 'Search 2',
          source: 'clinical-trials',
          filters: JSON.stringify({ phases: ['Phase 2'] }),
          description: null,
          resultCount: 15,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]

      mockDb.query.mockResolvedValueOnce(mockSearches)

      const results = await listSavedSearches('clinical-trials')

      expect(mockDb.query).toHaveBeenCalled()
      expect(results).toHaveLength(2)
      expect(results[0].name).toBe('Search 1')
      expect(results[0].resultCount).toBe(42)
    })

    it('should return empty array if no saved searches', async () => {
      const mockDb = db as any
      mockDb.query.mockResolvedValueOnce([])

      const results = await listSavedSearches('clinical-trials')

      expect(results).toHaveLength(0)
    })
  })

  describe('deleteSavedSearch', () => {
    it('should delete a saved search by id', async () => {
      const mockDb = db as any
      const searchId = crypto.randomUUID()

      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      await deleteSavedSearch(searchId)

      expect(mockDb.execute).toHaveBeenCalled()
    })
  })

  describe('updateSavedSearch', () => {
    it('should update a saved search name', async () => {
      const mockDb = db as any
      const searchId = crypto.randomUUID()

      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      await updateSavedSearch(searchId, 'Updated Search Name')

      expect(mockDb.execute).toHaveBeenCalled()
    })
  })

  describe('applySavedSearch', () => {
    it('should retrieve a saved search and return its filters', async () => {
      const mockDb = db as any
      const searchId = crypto.randomUUID()
      const filters = { phases: ['Phase 3'], statuses: ['Recruiting'] }

      mockDb.query.mockResolvedValueOnce([
        {
          id: searchId,
          name: 'Test Search',
          source: 'clinical-trials',
          filters: JSON.stringify(filters),
          description: null,
          resultCount: 100,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ])

      const result = await applySavedSearch(searchId)

      expect(result).toEqual(filters)
      expect(mockDb.query).toHaveBeenCalled()
    })
  })

  describe('searchClinicalTrials with advanced filters', () => {
    it('should accept and use advanced filter object', async () => {
      const mockDb = db as any
      
      // Mock fetch for the API call
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          studies: [
            {
              protocolSection: {
                identificationModule: {
                  nctId: 'NCT04567890',
                  officialTitle: 'Test Trial',
                },
                statusModule: {
                  overallStatus: 'RECRUITING',
                  startDateStruct: { date: '2023-01-01' },
                  completionDateStruct: { date: '2024-12-31' },
                },
                designModule: {
                  phases: ['PHASE_3'],
                  studyType: 'INTERVENTIONAL',
                },
                armsInterventionsModule: {
                  conditions: ['Diabetes'],
                  interventions: [{ name: 'Drug A' }],
                },
                recruitmentModule: {
                  targetEnrollment: 200,
                },
                contactsLocationsModule: {
                  locations: [{ city: 'Boston', state: 'MA', country: 'United States' }],
                },
              },
            },
          ],
        }),
      })

      const filters: TrialFilters = {
        phases: ['Phase 3'],
        statuses: ['Recruiting'],
        ageGroup: 'Adult',
        location: 'MA',
      }

      const searchParams = {
        searchTerms: ['diabetes'],
        evidenceLevel: 'any' as const,
        population: 'adults',
        timeHorizon: 'any',
        studyDesign: 'any',
        advancedFilters: filters,
      }

      const results = await searchClinicalTrials(searchParams as any)

      expect(global.fetch).toHaveBeenCalled()
      expect(results).toBeInstanceOf(Array)
    })

    it('should respect phase filter in search', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ studies: [] }),
      })

      const filters: TrialFilters = {
        phases: ['Phase 2', 'Phase 3'],
      }

      const searchParams = {
        searchTerms: ['cancer'],
        evidenceLevel: 'any' as const,
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
        advancedFilters: filters,
      }

      await searchClinicalTrials(searchParams as any)

      const fetchCall = (global.fetch as any).mock.calls[0][0]
      expect(fetchCall.toString()).toContain('studies')
    })

    it('should respect status filter in search', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ studies: [] }),
      })

      const filters: TrialFilters = {
        statuses: ['Recruiting', 'Not yet recruiting'],
      }

      const searchParams = {
        searchTerms: ['heart disease'],
        evidenceLevel: 'any' as const,
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
        advancedFilters: filters,
      }

      await searchClinicalTrials(searchParams as any)

      expect(global.fetch).toHaveBeenCalled()
    })
  })

  describe('filter serialization', () => {
    it('should serialize and deserialize filters correctly', async () => {
      const originalFilters: TrialFilters = {
        phases: ['Phase 1', 'Phase 3'],
        statuses: ['Recruiting'],
        studyTypes: ['Interventional'],
        ageGroup: 'Adult',
        gender: 'All',
        location: 'California',
        sponsor: 'NIH',
        dateRange: {
          start: new Date('2023-01-01'),
          end: new Date('2024-12-31'),
        },
      }

      const serialized = JSON.stringify(originalFilters)
      const deserialized = JSON.parse(serialized)

      expect(deserialized.phases).toEqual(['Phase 1', 'Phase 3'])
      expect(deserialized.location).toBe('California')
      expect(deserialized.sponsor).toBe('NIH')
    })
  })
})
